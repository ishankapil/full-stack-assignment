$gatewayUrl = "http://localhost:8080"
$headers = @{ "Content-Type" = "application/json" }

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   Starting Verification and Integration Tests" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. Stop any existing processes on ports 8080-8083 first
$ports = 8080, 8081, 8082, 8083
foreach ($port in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($conns) {
        $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($pid in $pids) {
            Write-Host "Cleaning up process on port $port (PID: $pid)..." -ForegroundColor Gray
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
    }
}

# 2. Start services in background
function Start-ServiceProcess($name, $jarPath, $port) {
    Write-Host "Starting $name on port $port..." -ForegroundColor Yellow
    $logOut = Join-Path $PSScriptRoot "$name-test.log"
    $logErr = Join-Path $PSScriptRoot "$name-test-error.log"
    
    $proc = Start-Process java -ArgumentList "-jar", $jarPath -NoNewWindow -RedirectStandardOutput $logOut -RedirectStandardError $logErr -PassThru
    
    $started = $false
    for ($i = 0; $i -lt 20; $i++) {
        Start-Sleep -Seconds 1
        $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($conn) {
            $started = $true
            break
        }
    }
    
    if ($started) {
        Write-Host "$name is up and running." -ForegroundColor Green
        return $proc
    } else {
        Write-Host "$name failed to respond on port $port. Log tail:" -ForegroundColor Red
        if (Test-Path $logErr) { Get-Content $logErr -Tail 10 }
        throw "Failed to start $name"
    }
}

$processes = @()
try {
    $processes += Start-ServiceProcess "auth-service" "auth-service\target\auth-service-0.0.1-SNAPSHOT.jar" 8081
    $processes += Start-ServiceProcess "movie-service" "movie-service\target\movie-service-0.0.1-SNAPSHOT.jar" 8082
    $processes += Start-ServiceProcess "booking-service" "booking-service\target\booking-service-0.0.1-SNAPSHOT.jar" 8083
    $processes += Start-ServiceProcess "api-gateway" "api-gateway\target\api-gateway-0.0.1-SNAPSHOT.jar" 8080
    
    Write-Host "`nAll services started. Waiting 3 seconds for gateway routing tables to warm up..." -ForegroundColor Yellow
    Start-Sleep -Seconds 3

    # 3. Perform API Integration Tests
    Write-Host "`n[TEST 1] Register User via Gateway (Public)..." -ForegroundColor Yellow
    $regBody = @{
        username = "apiuser"
        name = "API Tester"
        password = "testpassword"
    } | ConvertTo-Json
    
    $regResponse = Invoke-WebRequest -Uri "$gatewayUrl/auth/register" -Method Post -Body $regBody -Headers $headers -UseBasicParsing
    Write-Host "SUCCESS: Registration response: $($regResponse.Content)" -ForegroundColor Green

    Write-Host "`n[TEST 2] Login via Gateway (Public)..." -ForegroundColor Yellow
    $loginBody = @{
        username = "apiuser"
        password = "testpassword"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-WebRequest -Uri "$gatewayUrl/auth/login" -Method Post -Body $loginBody -Headers $headers -UseBasicParsing
    $loginJson = $loginResponse.Content | ConvertFrom-Json
    $token = $loginJson.token
    Write-Host "SUCCESS: Login response received. Token obtained: $($token.Substring(0, 15))..." -ForegroundColor Green

    Write-Host "`n[TEST 3] Access /movies without JWT (Expect 401 Reject)..." -ForegroundColor Yellow
    try {
        $failResponse = Invoke-WebRequest -Uri "$gatewayUrl/movies" -Method Get -UseBasicParsing
        Write-Host "FAILED: Endpoint succeeded without JWT!" -ForegroundColor Red
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq 401) {
            Write-Host "SUCCESS: Request correctly rejected with 401 Unauthorized." -ForegroundColor Green
        } else {
            Write-Host "FAILED: Unexpected status code: $statusCode" -ForegroundColor Red
        }
    }

    Write-Host "`n[TEST 4] Access /movies with JWT (Expect 200 OK)..." -ForegroundColor Yellow
    $authHeaders = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    $moviesResponse = Invoke-WebRequest -Uri "$gatewayUrl/movies" -Method Get -Headers $authHeaders -UseBasicParsing
    Write-Host "SUCCESS: Movies catalog retrieved: $($moviesResponse.Content)" -ForegroundColor Green

    Write-Host "`n[TEST 5] Create Booking via Gateway (Expect 201 Created & Inter-Service Call)..." -ForegroundColor Yellow
    $bookingBody = @{
        username = "apiuser"
        movieId = 1
        seats = 2
    } | ConvertTo-Json
    $bookingResponse = Invoke-WebRequest -Uri "$gatewayUrl/booking/create" -Method Post -Body $bookingBody -Headers $authHeaders -UseBasicParsing
    Write-Host "SUCCESS: Booking confirmation: $($bookingResponse.Content)" -ForegroundColor Green

    Write-Host "`n[TEST 6] Retrieve Bookings for User via Gateway (Expect 200 OK)..." -ForegroundColor Yellow
    $bookingsResponse = Invoke-WebRequest -Uri "$gatewayUrl/booking/user/apiuser" -Method Get -Headers $authHeaders -UseBasicParsing
    Write-Host "SUCCESS: User Bookings: $($bookingsResponse.Content)" -ForegroundColor Green

} catch {
    Write-Host "`nVerification failed with exception: $_" -ForegroundColor Red
} finally {
    Write-Host "`n=============================================" -ForegroundColor Cyan
    Write-Host "   Shutting Down Microservices               " -ForegroundColor Cyan
    Write-Host "=============================================" -ForegroundColor Cyan
    
    foreach ($proc in $processes) {
        if ($proc) {
            Write-Host "Stopping process PID: $($proc.Id)..." -ForegroundColor Yellow
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "All processes cleaned up." -ForegroundColor Green
}
