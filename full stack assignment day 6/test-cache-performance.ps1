# CinePass Redis Cache Performance Benchmark Script

$gatewayUrl = "http://localhost:8080"
$username = "perf_tester_" + (Get-Random)
$password = "testpass123"

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "      CinePass Redis Caching Benchmark Test         " -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan

# 1. Register a test user
Write-Host "Registering test user '$username'..." -ForegroundColor Yellow
$regBody = @{
    username = $username
    name     = "Performance Tester"
    password = $password
} | ConvertTo-Json

try {
    $regResponse = Invoke-RestMethod -Uri "$gatewayUrl/auth/register" -Method Post -Body $regBody -ContentType "application/json"
    Write-Host "Registration successful!" -ForegroundColor Green
} catch {
    Write-Host "Failed to register test user. Make sure the microservices are running on port 8080." -ForegroundColor Red
    Write-Host $_.Exception.Message
    Exit 1
}

# 2. Login to get JWT Token
Write-Host "Logging in to obtain JWT Token..." -ForegroundColor Yellow
$loginBody = @{
    username = $username
    password = $password
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "$gatewayUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token
Write-Host "JWT Token obtained successfully!" -ForegroundColor Green

$headers = @{
    Authorization = "Bearer $token"
}

# 3. Call seat availability endpoint multiple times to measure latency
$showId = 201
$url = "$gatewayUrl/shows/$showId/availability"

Write-Host "`nStarting availability retrieval performance test..." -ForegroundColor Cyan
Write-Host "Target URL: $url" -ForegroundColor DarkGray

# Call 1 (Uncached - First access hits the mock database which has a 500ms delay)
Write-Host "Call 1: Requesting seat availability (Uncached / DB query)..." -ForegroundColor Yellow
$sw = [System.Diagnostics.Stopwatch]::StartNew()
$res1 = Invoke-RestMethod -Uri $url -Method Get -Headers $headers
$sw.Stop()
$time1 = $sw.ElapsedMilliseconds
Write-Host "Call 1 Response: $($res1 | ConvertTo-Json -Compress)" -ForegroundColor Gray
Write-Host "Call 1 Latency: $time1 ms" -ForegroundColor Red

# Call 2 to 5 (Cached - Redis returns values instantly)
$cachedTimes = @()
for ($i = 2; $i -le 5; $i++) {
    Write-Host "Call $($i): Requesting seat availability (Cached / Redis)..." -ForegroundColor Yellow
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $res = Invoke-RestMethod -Uri $url -Method Get -Headers $headers
    $sw.Stop()
    $cachedTimes += $sw.ElapsedMilliseconds
    Write-Host "Call $i Latency: $($sw.ElapsedMilliseconds) ms" -ForegroundColor Green
}

# Calculate Average Cached Latency
$avgCached = ($cachedTimes | Measure-Object -Average).Average
$speedup = $time1 / $avgCached

Write-Host "`n=====================================================" -ForegroundColor Cyan
Write-Host "                  TEST SUMMARY                       " -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "First Call Latency (DB Read):    $time1 ms" -ForegroundColor Red
Write-Host "Avg Subsequent Latency (Redis):  $($avgCached.ToString("F2")) ms" -ForegroundColor Green
Write-Host "Performance Speedup Factor:      $($speedup.ToString("F2"))x faster" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
