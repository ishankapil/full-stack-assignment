$mvnPath = Join-Path $PSScriptRoot "maven\apache-maven-3.9.6\bin\mvn.cmd"

if (-not (Test-Path $mvnPath)) {
    Write-Host "Error: Local Apache Maven is not found. Please run download-maven.ps1 first." -ForegroundColor Red
    Exit 1
}

# 1. Compile all microservices
$services = "auth-service", "movie-service", "booking-service", "api-gateway"

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   Compiling Movie Booking Microservices     " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

foreach ($service in $services) {
    Write-Host "Building $service..." -ForegroundColor Yellow
    Push-Location $service
    & $mvnPath clean package -DskipTests
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed for $service!" -ForegroundColor Red
        Pop-Location
        Exit 1
    }
    Pop-Location
}

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   Starting Movie Booking Microservices      " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Helper to start process in background and redirect outputs
function Start-ServiceProcess($name, $jarPath, $port) {
    Write-Host "Starting $name on port $port..." -ForegroundColor Yellow
    $logOut = Join-Path $PSScriptRoot "$name.log"
    $logErr = Join-Path $PSScriptRoot "$name-error.log"
    
    # Run java jar in background redirecting stdout and stderr
    Start-Process java -ArgumentList "-jar", $jarPath -NoNewWindow -RedirectStandardOutput $logOut -RedirectStandardError $logErr
    
    # Wait for the service to start listening on its port
    $started = $false
    for ($i = 0; $i -lt 15; $i++) {
        Start-Sleep -Seconds 1
        $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($conn) {
            $started = $true
            break
        }
    }
    
    if ($started) {
        Write-Host "$name started successfully (listening on port $port)." -ForegroundColor Green
    } else {
        Write-Host "Warning: $name started but port $port is not yet responding. Check $name-error.log for details." -ForegroundColor DarkYellow
    }
}

# 2. Run services in dependency order
Start-ServiceProcess "auth-service" "auth-service\target\auth-service-0.0.1-SNAPSHOT.jar" 8081
Start-ServiceProcess "movie-service" "movie-service\target\movie-service-0.0.1-SNAPSHOT.jar" 8082
Start-ServiceProcess "booking-service" "booking-service\target\booking-service-0.0.1-SNAPSHOT.jar" 8083
Start-ServiceProcess "api-gateway" "api-gateway\target\api-gateway-0.0.1-SNAPSHOT.jar" 8080

Write-Host "=============================================" -ForegroundColor Green
Write-Host "All services are up and running!" -ForegroundColor Green
Write-Host "Open frontend\index.html in your browser to access the app." -ForegroundColor Green
Write-Host "API Gateway is listening at: http://localhost:8080" -ForegroundColor Green
Write-Host "To stop all services, run: .\stop-all.ps1" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
