$orderCode = "JM-20261210-JZ0VXZ"

$envLines  = Get-Content .env
$clientId  = (($envLines | Where-Object { $_ -match '^DOKU_CLIENT_ID=' }) -replace '^DOKU_CLIENT_ID=','').Trim().Trim('"')
$secretKey = (($envLines | Where-Object { $_ -match '^DOKU_SECRET_KEY=' }) -replace '^DOKU_SECRET_KEY=','').Trim().Trim('"')

$requestId = [guid]::NewGuid().ToString()
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
$target    = "/api/v1/webhooks/doku"
$rawBody   = "{`"order`":{`"invoice_number`":`"$orderCode`"},`"transaction`":{`"status`":`"SUCCESS`",`"original_request_id`":`"SIM-$requestId`"}}"

$sha256    = [System.Security.Cryptography.SHA256]::Create()
$digest    = [Convert]::ToBase64String($sha256.ComputeHash([Text.Encoding]::UTF8.GetBytes($rawBody)))

$component = "Client-Id:$clientId`nRequest-Id:$requestId`nRequest-Timestamp:$timestamp`nRequest-Target:$target`nDigest:$digest"
$hmac      = New-Object System.Security.Cryptography.HMACSHA256
$hmac.Key  = [Text.Encoding]::UTF8.GetBytes($secretKey)
$signature = "HMACSHA256=" + [Convert]::ToBase64String($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($component)))

Invoke-RestMethod -Uri "http://javamifi.test$target" -Method Post -ContentType "application/json" -Headers @{
    "Accept"            = "application/json"
    "Client-Id"         = $clientId
    "Request-Id"        = $requestId
    "Request-Timestamp" = $timestamp
    "Signature"         = $signature
} -Body $rawBody
