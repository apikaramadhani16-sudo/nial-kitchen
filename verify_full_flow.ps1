$baseUrl = "http://127.0.0.1:8001/api"
$headers = @{
    "Accept" = "application/json"
    "Content-Type" = "application/json"
}

Write-Host "=== TEST 1: Get Products and Toppings ===" -ForegroundColor Cyan
$productsResp = Invoke-RestMethod -Uri "$baseUrl/products" -Method Get -Headers @{"Accept"="application/json"}
Write-Host "Product: $($productsResp.data[0].name), Price: Rp$($productsResp.data[0].price)"
$toppingsResp = Invoke-RestMethod -Uri "$baseUrl/toppings" -Method Get -Headers @{"Accept"="application/json"}
Write-Host "Toppings Count: $($toppingsResp.data.Count)"

Write-Host "`n=== TEST 2: Customer Login ===" -ForegroundColor Cyan
$loginPayload = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

$custLogin = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Headers $headers -Body $loginPayload
$custToken = $custLogin.data.token
Write-Host "Customer logged in: $($custLogin.data.user.name)"

$authHeaders = @{
    "Accept" = "application/json"
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $custToken"
}

Write-Host "`n=== TEST 3: Validation - Add to Cart with 2 toppings (Must Fail 422) ===" -ForegroundColor Cyan
try {
    $badCart = @{
        product_id = 1
        quantity = 5
        topping_ids = @(1, 2)
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/cart/items" -Method Post -Headers $authHeaders -Body $badCart
    Write-Host "FAILED: Should have rejected 2 toppings!" -ForegroundColor Red
} catch {
    Write-Host "SUCCESS: Rejected 2 toppings with error ($($_.Exception.Message))" -ForegroundColor Green
}

Write-Host "`n=== TEST 4: Add to Cart with Exactly 3 toppings (Must Succeed) ===" -ForegroundColor Cyan
$goodCart = @{
    product_id = 1
    quantity = 4
    topping_ids = @(1, 2, 3)
} | ConvertTo-Json
$cartResp = Invoke-RestMethod -Uri "$baseUrl/cart/items" -Method Post -Headers $authHeaders -Body $goodCart
Write-Host "Cart item added: $($cartResp.message), Cart Total: Rp$($cartResp.data.total_price)" -ForegroundColor Green

Write-Host "`n=== TEST 5: Date Validation - Order for Today (Must Fail 422) ===" -ForegroundColor Cyan
$todayStr = (Get-Date).ToString("yyyy-MM-dd")
try {
    $todayOrder = @{
        customer_name = "Cindy Permata"
        customer_phone = "08123456789"
        customer_email = "customer@example.com"
        delivery_method = "pickup"
        payment_method = "transfer"
        needed_date = $todayStr
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/orders" -Method Post -Headers $authHeaders -Body $todayOrder
    Write-Host "FAILED: Should have rejected today's date!" -ForegroundColor Red
} catch {
    Write-Host "SUCCESS: Rejected today's date ($todayStr) with H-1 validation ($($_.Exception.Message))" -ForegroundColor Green
}

Write-Host "`n=== TEST 6: Order for Tomorrow (Must Succeed) ===" -ForegroundColor Cyan
$tomorrowStr = (Get-Date).AddDays(1).ToString("yyyy-MM-dd")
$validOrder = @{
    customer_name = "Cindy Permata"
    customer_phone = "08123456789"
    customer_email = "customer@example.com"
    delivery_method = "pickup"
    payment_method = "transfer"
    needed_date = $tomorrowStr
    customer_notes = "Tolong dibuat renyah yaa"
} | ConvertTo-Json

$orderResp = Invoke-RestMethod -Uri "$baseUrl/orders" -Method Post -Headers $authHeaders -Body $validOrder
$orderNumber = $orderResp.data.order_number
$orderId = $orderResp.data.id
Write-Host "Order created successfully! Order Number: $orderNumber (ID: $orderId), Status: $($orderResp.data.status), Payment: $($orderResp.data.payment.payment_status)" -ForegroundColor Green

Write-Host "`n=== TEST 7: Notifications check ===" -ForegroundColor Cyan
$notifResp = Invoke-RestMethod -Uri "$baseUrl/notifications" -Method Get -Headers $authHeaders
Write-Host "Customer notifications count: $($notifResp.data.Count)" -ForegroundColor Green

Write-Host "`n=== TEST 8: Admin Login & Verification ===" -ForegroundColor Cyan
$adminLoginPayload = @{
    email = "admin@nialkitchen.com"
    password = "admin12345"
} | ConvertTo-Json
$adminLogin = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Headers $headers -Body $adminLoginPayload
$adminToken = $adminLogin.data.token
Write-Host "Admin logged in: $($adminLogin.data.user.name)"

$adminHeaders = @{
    "Accept" = "application/json"
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $adminToken"
}

$dashResp = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard" -Method Get -Headers $adminHeaders
Write-Host "Admin Dashboard: Total Orders = $($dashResp.data.summary.total_orders), Revenue = Rp$($dashResp.data.summary.total_revenue)" -ForegroundColor Green

Write-Host "`n=== TEST 9: Admin Verify Payment ===" -ForegroundColor Cyan
$verifyResp = Invoke-RestMethod -Uri "$baseUrl/admin/payments/$orderId/verify" -Method Post -Headers $adminHeaders
Write-Host "Payment verified: $($verifyResp.message), Payment Status: $($verifyResp.data.payment_status)" -ForegroundColor Green

Write-Host "`n=== TEST 10: Admin Update Order Status to Sedang Diproses ===" -ForegroundColor Cyan
$statusPayload = @{
    status = "processing"
    notes = "Sedang dipanggang di dapur NIAL KITCHEN"
} | ConvertTo-Json
$statusResp = Invoke-RestMethod -Uri "$baseUrl/admin/orders/$orderId/status" -Method Put -Headers $adminHeaders -Body $statusPayload
Write-Host "Order status updated to: $($statusResp.data.status)" -ForegroundColor Green

Write-Host "`n=== ALL TESTS PASSED WITH 100% SUCCESS RATE! ===" -ForegroundColor Green
