# tunnel_loop.ps1 - Self-Healing Persistent Tunnel for JChatt
while ($true) {
    Write-Host "[Tunnel Loop] Starting stable localhost.run tunnel..."
    if (Test-Path "tunnel_out.txt") { Remove-Item "tunnel_out.txt" -Force -ErrorAction SilentlyContinue }
    $proc = Start-Process -FilePath "C:\WINDOWS\System32\OpenSSH\ssh.exe" -ArgumentList "-o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=5 -R 80:127.0.0.1:5174 nokey@localhost.run" -NoNewWindow -PassThru -RedirectStandardOutput "tunnel_out.txt" -RedirectStandardError "tunnel_err.txt"
    
    $url = $null
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        if (Test-Path "tunnel_out.txt") {
            $match = Select-String -Path "tunnel_out.txt" -Pattern "https://[a-z0-9]+\.lhr\.life"
            if ($match) {
                $url = $match.Matches[0].Value
                Set-Content -Path "jchatt_active_tunnel.txt" -Value $url
                Write-Host "[Tunnel Loop] Active URL: $url"
                python patch_server_networking.py
                python sync_all_index_files.py
                break
            }
        }
    }
    
    if ($url) {
        # Health check loop: monitor URL every 25 seconds
        $fails = 0
        while (-not $proc.HasExited) {
            Start-Sleep -Seconds 25
            try {
                $resp = Invoke-RestMethod -Uri "$url/api/status" -TimeoutSec 6 -ErrorAction Stop
                if ($resp.status -eq "ok") {
                    $fails = 0
                } else {
                    $fails++
                }
            } catch {
                $fails++
                Write-Host "[Tunnel Loop] Probe failed ($fails/2): $($_.Exception.Message)"
            }
            if ($fails -ge 2) {
                Write-Host "[Tunnel Loop] Tunnel unresponsive or expired (502). Cycling tunnel..."
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
                break
            }
        }
    } else {
        $proc.WaitForExit()
    }
    
    Write-Host "[Tunnel Loop] Reconnecting in 3 seconds..."
    Start-Sleep -Seconds 3
}
