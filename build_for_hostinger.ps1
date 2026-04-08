# Script para preparar o deploy na Hostinger
# Requer Node.js instalado e no PATH

$env:Path = "C:\Progra~1\nodejs;" + $env:Path

Write-Host "Iniciando processo de build..." -ForegroundColor Green

# 1. Limpar pasta dist anterior
if (Test-Path "dist") {
    Write-Host "Limpando pasta dist..."
    Remove-Item -Recurse -Force "dist"
}

# 2. Executar build do Vite
Write-Host "Executando npm run build..." -ForegroundColor Cyan
& "C:\Progra~1\nodejs\npm.cmd" run build

# 3. Verificar sucesso
if (Test-Path "dist\index.html") {
    Write-Host "Build concluído com sucesso!" -ForegroundColor Green
    
    # 4. Criar arquivo ZIP
    $zipName = "hostinger_deploy.zip"
    if (Test-Path $zipName) { Remove-Item $zipName }
    
    Write-Host "Criando arquivo ZIP ($zipName)..."
    Compress-Archive -Path "dist\*" -DestinationPath $zipName -Force
    
    Write-Host "Tudo pronto! Siga as instruções em HOSTINGER_GUIDE.md" -ForegroundColor Green
    Write-Host "Arquivo para upload: $zipName" -ForegroundColor Cyan
} else {
    Write-Host "O build falhou ou a pasta dist não foi gerada corretamente." -ForegroundColor Red
    exit 1
}
