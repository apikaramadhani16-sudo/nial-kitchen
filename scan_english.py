import os
import re

src_dir = r"C:\piebuah1\frontend\src"

english_patterns = [
    r"\bDashboard\b",
    r"\bSign in\b",
    r"\bSign up\b",
    r"\bLog in\b",
    r"\bLog out\b",
    r"\bLogin\b",
    r"\bLogout\b",
    r"\bRegister\b",
    r"\bTotal Revenue\b",
    r"\bOverview\b",
    r"\bRecent Orders\b",
    r"\bAction\b",
    r"\bActions\b",
    r"\bExport CSV\b",
    r"\bFilter\b",
    r"\bSearch\b",
    r"\bPending\b",
    r"\bProcessing\b",
    r"\bDelivered\b",
    r"\bCancelled\b",
    r"\bCompleted\b",
    r"\bWaiting Verification\b",
    r"\bVerified\b",
    r"\bRejected\b",
    r"\bDaily Capacity\b",
    r"\bUnit Price\b",
    r"\bStock\b",
    r"\bSave Changes\b",
    r"\bCancel\b",
    r"\bSubmit\b",
    r"\bBack\b",
    r"\bView Details\b",
    r"\bOrder Details\b",
    r"\bOrder Summary\b",
    r"\bOrder History\b",
    r"\bChange Password\b",
    r"\bCurrent Password\b",
    r"\bNew Password\b",
    r"\bConfirm Password\b",
    r"\bUpload Proof\b",
    r"\bHomemade\b",
    r"\bShopping Cart\b",
    r"\bCart\b",
    r"\bCheckout\b",
    r"\bDelivery Fee\b",
    r"\bPickup\b",
    r"\bDelivery\b",
    r"\bPayment Method\b",
    r"\bCash\b",
    r"\bTransfer\b",
    r"\bAccount Number\b",
    r"\bAccount Name\b",
    r"\bTrack Order\b",
    r"\bTracking\b",
    r"\bSettings\b",
    r"\bCustomer\b",
    r"\bCustomers\b",
    r"\bProduct\b",
    r"\bProducts\b",
    r"\bOrders\b",
    r"\bPayments\b",
    r"\bNotifications\b"
]

results = {}

for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith(('.jsx', '.js')):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                lines = f.readlines()
            relpath = os.path.relpath(filepath, src_dir)
            file_matches = []
            for idx, line in enumerate(lines):
                # Ignore import lines, comments, routes, or url paths like api.get('/orders')
                stripped = line.strip()
                if stripped.startswith('import ') or stripped.startswith('//') or stripped.startswith('/*'):
                    continue
                for pat in english_patterns:
                    # check if match exists
                    found = re.findall(pat, line, re.IGNORECASE)
                    if found:
                        # Check if it appears in text: between > and <, or in placeholder="", title="", text=""
                        # or in UI strings
                        for word in found:
                            file_matches.append((idx + 1, word, stripped))
            if file_matches:
                results[relpath] = file_matches

print(f"Found matches in {len(results)} files:")
for relpath, matches in results.items():
    print(f"\n--- {relpath} ({len(matches)} matches) ---")
    for line_num, word, text in matches[:10]:
        print(f"  L{line_num} [{word}]: {text[:80]}")
