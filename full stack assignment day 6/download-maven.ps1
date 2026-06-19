$mavenVersion = "3.9.6"
$url = "https://archive.apache.org/dist/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip"
$output = Join-Path -Path $PSScriptRoot -ChildPath "maven.zip"
$extractPath = Join-Path -Path $PSScriptRoot -ChildPath "maven"

if (-not (Test-Path (Join-Path $extractPath "apache-maven-$mavenVersion"))) {
    Write-Host "Downloading Maven $mavenVersion from $url..."
    Invoke-WebRequest -Uri $url -OutFile $output -UserAgent "Mozilla/5.0"
    Write-Host "Extracting Maven..."
    Expand-Archive -Path $output -DestinationPath $extractPath
    Remove-Item $output
    Write-Host "Maven downloaded and extracted successfully."
} else {
    Write-Host "Maven already exists in $extractPath."
}
