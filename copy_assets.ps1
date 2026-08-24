# PowerShell Script to copy legacy assets to the React Redesign public folder
$destination = "public\assets"

# Create destination directories if they don't exist
New-Item -ItemType Directory -Force -Path "$destination\images"
New-Item -ItemType Directory -Force -Path "$destination\img"
New-Item -ItemType Directory -Force -Path "$destination\Files"
New-Item -ItemType Directory -Force -Path "$destination\new navi menu"

Write-Host "Copying images..." -ForegroundColor Cyan
Copy-Item -Path "..\images\*" -Destination "$destination\images" -Recurse -Force

Write-Host "Copying img..." -ForegroundColor Cyan
Copy-Item -Path "..\img\*" -Destination "$destination\img" -Recurse -Force

Write-Host "Copying Files..." -ForegroundColor Cyan
Copy-Item -Path "..\Files\*" -Destination "$destination\Files" -Recurse -Force

Write-Host "Copying PDF Newsletters from new navi menu..." -ForegroundColor Cyan
Copy-Item -Path "..\new navi menu\*.pdf" -Destination "$destination\new navi menu" -Force

Write-Host "Asset migration completed successfully!" -ForegroundColor Green
