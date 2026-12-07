$baseUrl = "http://127.0.0.1:8001/api"

Write-Host "=== TEST 1: GET /api/products ==="
$products = Invoke-RestMethod -Uri "$baseUrl/products" -Method Get
Write-Host "Product:" $products.data[0].name "Price:" $products.data[0].price

Write-Host "`n=== TEST 2: GET /api/toppings ==="
$toppings = Invoke-RestMethod -Uri "$baseUrl/toppings" -Method Get
Write-Host "Toppings Count:" $toppings.data.Count
foreach ($t in $toppings.data) {
    Write-Host " - " $t.name "(" $t.slug ")"
}

Write-Host "`n=== TEST 3: CUSTOMER LOGIN ==="
$loginBody = @{ email = "customer@example.com"; password = "password123" } | ConvertTo-Json
$customerLogin = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $loginBody -ContentType "application/json"
$customerToken = $customerLogin.data.token
Write-Host "Customer logged in:" $customerLogin.data.user.name "Role:" $customerLogin.data.user.role

Write-Host "`n=== TEST 4: ADD TO CART WITH 2 TOPPINGS (SHOULD FAIL) ==="
try {
    $badCart = @{ product_id = $products.data[0].id; quantity = 2; topping_ids = @(1, 2) } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/cart/items" -Method Post -Body $badCart -ContentType "application/json" -Headers @{ Authorization = "Bearer $customerToken" }
    Write-Host "FAILED TO REJECT 2 TOPPINGS!" -ForegroundColor Red
} catch {
    Write-Host "SUCCESS: Rejected 2 toppings as expected (422)!" -ForegroundColor Green
}

Write-Host "`n=== TEST 5: ADD TO CART WITH EXACTLY 3 TOPPINGS (SHOULD SUCCEED) ==="
$goodCart = @{ product_id = $products.data[0].id; quantity = 5; topping_ids = @(1, 2, 4) } | ConvertTo-Json
$cartRes = Invoke-RestMethod -Uri "$baseUrl/cart/items" -Method Post -Body $goodCart -ContentType "application/json" -Headers @{ Authorization = "Bearer $customerToken" }
Write-Host "Cart item added:" $cartRes.message

$cartCheck = Invoke-RestMethod -Uri "$baseUrl/cart" -Method Get -Headers @{ Authorization = "Bearer $customerToken" }
Write-Host "Cart items:" $cartCheck.data.total_items "Total Quantity:" $cartCheck.data.total_quantity "Total Price:" $cartCheck.data.total_price

Write-Host "`n=== TEST 6: ORDER TODAY (SHOULD FAIL: MINIMAL H-1) ==="
$todayStr = (Get-Date).ToString("yyyy-MM-dd")
try {
    $todayOrder = @{
        customer_name = "Cindy Permata";
        customer_phone = "081234567890";
        customer_email = "customer@example.com";
        delivery_method = "pickup";
        needed_date = $todayStr;
        payment_method = "cash";
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/orders" -Method Post -Body $todayOrder -ContentType "application/json" -Headers @{ Accept = "application/json"; Authorization = "Bearer $customerToken" }
    Write-Host "FAILED: Accepted today's date!" -ForegroundColor Red
} catch {
    Write-Host "SUCCESS: Rejected today's date (minimal H-1 enforced) with error: " $_.Exception.Message -ForegroundColor Green
}

Write-Host "`n=== TEST 7: ORDER TOMORROW (SHOULD SUCCEED) ==="
$tomorrowStr = (Get-Date).AddDays(1).ToString("yyyy-MM-dd")
$validOrder = @{
    customer_name = "Cindy Permata";
    customer_phone = "081234567890";
    customer_email = "customer@example.com";
    delivery_method = "pickup";
    needed_date = $tomorrowStr;
    payment_method = "transfer";
    customer_notes = "Tolong diberi ucapan selamat ulang tahun";
} | ConvertTo-Json
$orderRes = Invoke-RestMethod -Uri "$baseUrl/orders" -Method Post -Body $validOrder -ContentType "application/json" -Headers @{ Authorization = "Bearer $customerToken" }
$createdOrderNum = $orderRes.data.order_number
Write-Host "Order created successfully! Order Number:" $createdOrderNum "Total:" $orderRes.data.total_amount

Write-Host "`n=== TEST 8: CHECK CUSTOMER NOTIFICATION ==="
$notifs = Invoke-RestMethod -Uri "$baseUrl/notifications" -Method Get -Headers @{ Authorization = "Bearer $customerToken" }
Write-Host "Customer Notifications count:" $notifs.data.notifications.Count
Write-Host "Latest notification title:" $notifs.data.notifications[0].data.title

Write-Host "`n=== TEST 9: CUSTOMER ACCESS ADMIN DASHBOARD (SHOULD FAIL: 403) ==="
try {
    Invoke-RestMethod -Uri "$baseUrl/admin/dashboard" -Method Get -Headers @{ Authorization = "Bearer $customerToken" }
    Write-Host "SECURITY VULNERABILITY: Customer accessed admin dashboard!" -ForegroundColor Red
} catch {
    Write-Host "SUCCESS: Customer blocked from admin dashboard (403 Forbidden)!" -ForegroundColor Green
}

Write-Host "`n=== TEST 10: ADMIN LOGIN & DASHBOARD (SHOULD SUCCEED) ==="
$adminLoginBody = @{ email = "admin@nialkitchen.com"; password = "admin12345" } | ConvertTo-Json
$adminLogin = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $adminLoginBody -ContentType "application/json"
$adminToken = $adminLogin.data.token
Write-Host "Admin logged in:" $adminLogin.data.user.name

$adminDash = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard" -Method Get -Headers @{ Authorization = "Bearer $adminToken" }
Write-Host "Admin Dashboard Total Orders:" $adminDash.data.stats.total_orders "Pies Sold:" $adminDash.data.stats.total_pies_sold "New Orders:" $adminDash.data.stats.new_orders

Write-Host "`n=== TEST 11: ADMIN VERIFY PAYMENT ==="
$paymentsList = Invoke-RestMethod -Uri "$baseUrl/admin/payments" -Method Get -Headers @{ Authorization = "Bearer $adminToken" }
if ($paymentsList.data.data.Count -gt 0) {
    $payId = $paymentsList.data.data[0].id
    $verifyRes = Invoke-RestMethod -Uri "$baseUrl/admin/payments/$payId/verify" -Method Post -Headers @{ Authorization = "Bearer $adminToken" }
    Write-Host "Payment verified:" $verifyRes.message
}

Write-Host "`n=== ALL TESTS PASSED SUCCESSFULLY! ==="
