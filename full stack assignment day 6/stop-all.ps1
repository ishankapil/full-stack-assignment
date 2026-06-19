$ports = 8080, 8081, 8082, 8083, 6379

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   Stopping Movie Booking Microservices     " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

$stoppedCount = 0
foreach ($port in $ports) {
    # Find TCP connections on the port
    $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($conns) {
        # Extract unique process IDs
        $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($pid in $pids) {
            $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "Stopping $($proc.Name) on port $port (PID: $pid)..." -ForegroundColor Yellow
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                $stoppedCount++
            }
        }
    }
}

if ($stoppedCount -eq 0) {
    Write-Host "No active microservices found running on ports $($ports -join ', ')." -ForegroundColor Gray
} else {
    Write-Host "Stopped $stoppedCount service process(es)." -ForegroundColor Green
}
Write-Host "Done." -ForegroundColor Green
