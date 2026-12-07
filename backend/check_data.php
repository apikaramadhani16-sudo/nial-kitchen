use App\Models\User;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Address;
use App\Models\Cart;
use App\Models\CartItem;
use Illuminate\Support\Facades\DB;

echo "=== USERS ===
";
foreach (User::all() as $u) {
    echo "ID: $u->id | Name: $u->name | Email: $u->email | Role: $u->role
";
}

echo "
=== ORDERS ===
";
echo "Total orders: " . Order::count() . "
";
foreach (Order::take(5)->get() as $o) {
    echo "Order: $o->order_number | Customer: $o->customer_name | Total: Rp$o->total_amount | Status: $o->status
";
}
