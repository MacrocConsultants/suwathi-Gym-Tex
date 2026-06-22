#!/usr/bin/env python3
"""
Backend API Test Suite for Swathi Gudiyattam Textiles
Tests all backend endpoints as specified in test_result.md
"""

import requests
import json
import sys
from typing import Dict, Any

# Load environment variables
import os
from dotenv import load_dotenv
load_dotenv('/app/.env')

BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://316cc1d8-dcff-403f-a742-95ce22011a0c.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"
ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'swathi@2025')

# Test state
admin_token = None
test_order_id = None
test_product_id = None
test_category_slug = None

def log_test(name: str, passed: bool, details: str = ""):
    """Log test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"\n{status}: {name}")
    if details:
        print(f"  Details: {details}")
    return passed

def test_admin_login_success():
    """Test 1: POST /api/admin/login with correct password"""
    global admin_token
    try:
        response = requests.post(
            f"{API_URL}/admin/login",
            json={"password": ADMIN_PASSWORD},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Admin login (correct password)", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        if 'token' not in data:
            return log_test("Admin login (correct password)", False, 
                          "Response missing 'token' field")
        
        admin_token = data['token']
        return log_test("Admin login (correct password)", True, 
                       f"Token received: {admin_token[:20]}...")
    except Exception as e:
        return log_test("Admin login (correct password)", False, str(e))

def test_admin_login_failure():
    """Test 2: POST /api/admin/login with wrong password"""
    try:
        response = requests.post(
            f"{API_URL}/admin/login",
            json={"password": "wrongpassword123"},
            timeout=10
        )
        
        if response.status_code != 401:
            return log_test("Admin login (wrong password)", False, 
                          f"Expected 401, got {response.status_code}")
        
        return log_test("Admin login (wrong password)", True, 
                       "Correctly returned 401 Unauthorized")
    except Exception as e:
        return log_test("Admin login (wrong password)", False, str(e))

def test_get_categories_active():
    """Test 3: GET /api/categories (active only)"""
    try:
        response = requests.get(f"{API_URL}/categories", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET categories (active)", False, 
                          f"Expected 200, got {response.status_code}")
        
        categories = response.json()
        if not isinstance(categories, list):
            return log_test("GET categories (active)", False, 
                          "Response is not a list")
        
        # Should have 10 seed categories by default (all active)
        if len(categories) < 10:
            return log_test("GET categories (active)", False, 
                          f"Expected at least 10 categories, got {len(categories)}")
        
        return log_test("GET categories (active)", True, 
                       f"Received {len(categories)} active categories")
    except Exception as e:
        return log_test("GET categories (active)", False, str(e))

def test_get_categories_include_inactive():
    """Test 4: GET /api/categories?include_inactive=1"""
    try:
        response = requests.get(
            f"{API_URL}/categories?include_inactive=1", 
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("GET categories (include_inactive)", False, 
                          f"Expected 200, got {response.status_code}")
        
        categories = response.json()
        if not isinstance(categories, list):
            return log_test("GET categories (include_inactive)", False, 
                          "Response is not a list")
        
        # Check that all have 'active' field
        for cat in categories:
            if 'active' not in cat:
                return log_test("GET categories (include_inactive)", False, 
                              f"Category {cat.get('slug')} missing 'active' field")
        
        return log_test("GET categories (include_inactive)", True, 
                       f"Received {len(categories)} categories with active flags")
    except Exception as e:
        return log_test("GET categories (include_inactive)", False, str(e))

def test_category_toggle_inactive():
    """Test 5: PUT /api/categories/silk-sarees to inactive"""
    try:
        if not admin_token:
            return log_test("Toggle category inactive", False, 
                          "No admin token available")
        
        response = requests.put(
            f"{API_URL}/categories/silk-sarees",
            json={"active": False},
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Toggle category inactive", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        # Verify it's hidden from public GET
        pub_response = requests.get(f"{API_URL}/categories", timeout=10)
        categories = pub_response.json()
        silk_sarees = [c for c in categories if c['slug'] == 'silk-sarees']
        
        if silk_sarees:
            return log_test("Toggle category inactive", False, 
                          "silk-sarees still appears in public categories list")
        
        return log_test("Toggle category inactive", True, 
                       "silk-sarees hidden from public list")
    except Exception as e:
        return log_test("Toggle category inactive", False, str(e))

def test_products_filter_inactive_category():
    """Test 6: GET /api/products should exclude silk-sarees products"""
    try:
        response = requests.get(f"{API_URL}/products", timeout=10)
        
        if response.status_code != 200:
            return log_test("Products filter inactive category", False, 
                          f"Expected 200, got {response.status_code}")
        
        products = response.json()
        silk_products = [p for p in products if p.get('category') == 'silk-sarees']
        
        if silk_products:
            return log_test("Products filter inactive category", False, 
                          f"Found {len(silk_products)} silk-sarees products (should be 0)")
        
        return log_test("Products filter inactive category", True, 
                       "silk-sarees products correctly filtered out")
    except Exception as e:
        return log_test("Products filter inactive category", False, str(e))

def test_category_toggle_active():
    """Test 7: PUT /api/categories/silk-sarees back to active"""
    try:
        if not admin_token:
            return log_test("Toggle category active", False, 
                          "No admin token available")
        
        response = requests.put(
            f"{API_URL}/categories/silk-sarees",
            json={"active": True},
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Toggle category active", False, 
                          f"Expected 200, got {response.status_code}")
        
        # Verify it's back in public GET
        pub_response = requests.get(f"{API_URL}/categories", timeout=10)
        categories = pub_response.json()
        silk_sarees = [c for c in categories if c['slug'] == 'silk-sarees']
        
        if not silk_sarees:
            return log_test("Toggle category active", False, 
                          "silk-sarees not found in public categories list")
        
        return log_test("Toggle category active", True, 
                       "silk-sarees restored to public list")
    except Exception as e:
        return log_test("Toggle category active", False, str(e))

def test_create_custom_category():
    """Test 8: POST /api/categories to create custom category"""
    global test_category_slug
    try:
        if not admin_token:
            return log_test("Create custom category", False, 
                          "No admin token available")
        
        response = requests.post(
            f"{API_URL}/categories",
            json={"name": "Test Custom Category", "image": "https://example.com/test.jpg"},
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Create custom category", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        if 'slug' not in data:
            return log_test("Create custom category", False, 
                          "Response missing 'slug' field")
        
        test_category_slug = data['slug']
        
        # Verify it appears in include_inactive list
        check_response = requests.get(
            f"{API_URL}/categories?include_inactive=1", 
            timeout=10
        )
        categories = check_response.json()
        found = [c for c in categories if c['slug'] == test_category_slug]
        
        if not found:
            return log_test("Create custom category", False, 
                          "Created category not found in list")
        
        return log_test("Create custom category", True, 
                       f"Created category: {test_category_slug}")
    except Exception as e:
        return log_test("Create custom category", False, str(e))

def test_delete_custom_category():
    """Test 9: DELETE /api/categories/:slug for custom category"""
    try:
        if not admin_token:
            return log_test("Delete custom category", False, 
                          "No admin token available")
        
        if not test_category_slug:
            return log_test("Delete custom category", False, 
                          "No test category to delete")
        
        response = requests.delete(
            f"{API_URL}/categories/{test_category_slug}",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Delete custom category", False, 
                          f"Expected 200, got {response.status_code}")
        
        return log_test("Delete custom category", True, 
                       f"Deleted category: {test_category_slug}")
    except Exception as e:
        return log_test("Delete custom category", False, str(e))

def test_delete_seed_category_fails():
    """Test 10: DELETE /api/categories/:slug for seed category should fail"""
    try:
        if not admin_token:
            return log_test("Delete seed category (should fail)", False, 
                          "No admin token available")
        
        response = requests.delete(
            f"{API_URL}/categories/silk-sarees",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 400:
            return log_test("Delete seed category (should fail)", False, 
                          f"Expected 400, got {response.status_code}")
        
        return log_test("Delete seed category (should fail)", True, 
                       "Correctly returned 400 for seed category")
    except Exception as e:
        return log_test("Delete seed category (should fail)", False, str(e))

def test_category_unauthorized():
    """Test 11: PUT/POST/DELETE categories without token should return 401"""
    try:
        # Test PUT without token
        put_response = requests.put(
            f"{API_URL}/categories/silk-sarees",
            json={"active": False},
            timeout=10
        )
        
        if put_response.status_code != 401:
            return log_test("Category endpoints unauthorized", False, 
                          f"PUT expected 401, got {put_response.status_code}")
        
        # Test POST without token
        post_response = requests.post(
            f"{API_URL}/categories",
            json={"name": "Test"},
            timeout=10
        )
        
        if post_response.status_code != 401:
            return log_test("Category endpoints unauthorized", False, 
                          f"POST expected 401, got {post_response.status_code}")
        
        # Test DELETE without token
        delete_response = requests.delete(
            f"{API_URL}/categories/test",
            timeout=10
        )
        
        if delete_response.status_code != 401:
            return log_test("Category endpoints unauthorized", False, 
                          f"DELETE expected 401, got {delete_response.status_code}")
        
        return log_test("Category endpoints unauthorized", True, 
                       "All unauthorized requests correctly returned 401")
    except Exception as e:
        return log_test("Category endpoints unauthorized", False, str(e))

def test_create_order():
    """Test 12: POST /api/orders (public endpoint)"""
    global test_order_id
    try:
        order_data = {
            "items": [
                {
                    "id": "p-001",
                    "title": "Kanchipuram Pure Silk Saree",
                    "price": 12499,
                    "quantity": 1
                }
            ],
            "customer": {
                "name": "Priya Sharma",
                "email": "priya.sharma@example.com",
                "phone": "9876543210",
                "address": "123 MG Road, Bangalore, Karnataka 560001"
            },
            "payment_method": "cod",
            "subtotal": 12499,
            "shipping": 0,
            "total": 12499
        }
        
        response = requests.post(
            f"{API_URL}/orders",
            json=order_data,
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Create order", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        if 'order_id' not in data and 'id' not in data:
            return log_test("Create order", False, 
                          "Response missing order ID")
        
        test_order_id = data.get('order_id') or data.get('id')
        return log_test("Create order", True, 
                       f"Order created: {test_order_id}")
    except Exception as e:
        return log_test("Create order", False, str(e))

def test_get_order_by_id():
    """Test 13: GET /api/orders/:id (public endpoint)"""
    try:
        if not test_order_id:
            return log_test("Get order by ID", False, 
                          "No test order ID available")
        
        response = requests.get(
            f"{API_URL}/orders/{test_order_id}",
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Get order by ID", False, 
                          f"Expected 200, got {response.status_code}")
        
        data = response.json()
        if data.get('id') != test_order_id:
            return log_test("Get order by ID", False, 
                          f"Order ID mismatch: expected {test_order_id}, got {data.get('id')}")
        
        return log_test("Get order by ID", True, 
                       f"Retrieved order: {test_order_id}")
    except Exception as e:
        return log_test("Get order by ID", False, str(e))

def test_get_orders_list_unauthorized():
    """Test 14: GET /api/orders without token should return 401"""
    try:
        response = requests.get(f"{API_URL}/orders", timeout=10)
        
        if response.status_code != 401:
            return log_test("Get orders list (unauthorized)", False, 
                          f"Expected 401, got {response.status_code}")
        
        return log_test("Get orders list (unauthorized)", True, 
                       "Correctly returned 401")
    except Exception as e:
        return log_test("Get orders list (unauthorized)", False, str(e))

def test_get_orders_list_authorized():
    """Test 15: GET /api/orders with admin token"""
    try:
        if not admin_token:
            return log_test("Get orders list (authorized)", False, 
                          "No admin token available")
        
        response = requests.get(
            f"{API_URL}/orders",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Get orders list (authorized)", False, 
                          f"Expected 200, got {response.status_code}")
        
        orders = response.json()
        if not isinstance(orders, list):
            return log_test("Get orders list (authorized)", False, 
                          "Response is not a list")
        
        # Check if our test order is in the list
        if test_order_id:
            found = [o for o in orders if o.get('id') == test_order_id]
            if not found:
                return log_test("Get orders list (authorized)", False, 
                              "Test order not found in list")
        
        return log_test("Get orders list (authorized)", True, 
                       f"Retrieved {len(orders)} orders")
    except Exception as e:
        return log_test("Get orders list (authorized)", False, str(e))

def test_update_order_status():
    """Test 16: PUT /api/orders/:id with admin token"""
    try:
        if not admin_token:
            return log_test("Update order status", False, 
                          "No admin token available")
        
        if not test_order_id:
            return log_test("Update order status", False, 
                          "No test order ID available")
        
        response = requests.put(
            f"{API_URL}/orders/{test_order_id}",
            json={"status": "confirmed"},
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Update order status", False, 
                          f"Expected 200, got {response.status_code}")
        
        # Verify the status was updated
        check_response = requests.get(
            f"{API_URL}/orders/{test_order_id}",
            timeout=10
        )
        order = check_response.json()
        
        if order.get('status') != 'confirmed':
            return log_test("Update order status", False, 
                          f"Status not updated: {order.get('status')}")
        
        return log_test("Update order status", True, 
                       "Order status updated to 'confirmed'")
    except Exception as e:
        return log_test("Update order status", False, str(e))

def test_create_product():
    """Test 17: POST /api/products with admin token"""
    global test_product_id
    try:
        if not admin_token:
            return log_test("Create product", False, 
                          "No admin token available")
        
        product_data = {
            "title": "Test Silk Saree - Automated Test",
            "category": "silk-sarees",
            "price": 9999,
            "mrp": 14999,
            "stock": 10,
            "images": ["https://example.com/test1.jpg", "https://example.com/test2.jpg"],
            "description": "This is a test product created by automated testing",
            "fabric": "Pure Silk",
            "badges": ["Test"]
        }
        
        response = requests.post(
            f"{API_URL}/products",
            json=product_data,
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Create product", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        if 'id' not in data:
            return log_test("Create product", False, 
                          "Response missing 'id' field")
        
        test_product_id = data['id']
        
        # Verify it appears in public GET
        check_response = requests.get(f"{API_URL}/products", timeout=10)
        products = check_response.json()
        found = [p for p in products if p.get('id') == test_product_id]
        
        if not found:
            return log_test("Create product", False, 
                          "Created product not found in list")
        
        return log_test("Create product", True, 
                       f"Created product: {test_product_id}")
    except Exception as e:
        return log_test("Create product", False, str(e))

def test_delete_product():
    """Test 18: DELETE /api/products/:id with admin token"""
    try:
        if not admin_token:
            return log_test("Delete product", False, 
                          "No admin token available")
        
        if not test_product_id:
            return log_test("Delete product", False, 
                          "No test product ID available")
        
        response = requests.delete(
            f"{API_URL}/products/{test_product_id}",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Delete product", False, 
                          f"Expected 200, got {response.status_code}")
        
        # Verify it's removed from public GET
        check_response = requests.get(f"{API_URL}/products", timeout=10)
        products = check_response.json()
        found = [p for p in products if p.get('id') == test_product_id]
        
        if found:
            return log_test("Delete product", False, 
                          "Product still appears in list after deletion")
        
        return log_test("Delete product", True, 
                       f"Deleted product: {test_product_id}")
    except Exception as e:
        return log_test("Delete product", False, str(e))

def test_admin_stats():
    """Test 19: GET /api/admin/stats with admin token"""
    try:
        if not admin_token:
            return log_test("Admin stats", False, 
                          "No admin token available")
        
        response = requests.get(
            f"{API_URL}/admin/stats",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("Admin stats", False, 
                          f"Expected 200, got {response.status_code}")
        
        data = response.json()
        required_fields = ['total_orders', 'total_revenue', 'products', 
                          'categories', 'status_breakdown', 'recent_orders']
        
        missing = [f for f in required_fields if f not in data]
        if missing:
            return log_test("Admin stats", False, 
                          f"Missing fields: {', '.join(missing)}")
        
        return log_test("Admin stats", True, 
                       f"Stats: {data['total_orders']} orders, "
                       f"₹{data['total_revenue']} revenue, "
                       f"{data['products']} products, "
                       f"{data['categories']} categories")
    except Exception as e:
        return log_test("Admin stats", False, str(e))

def test_admin_stats_unauthorized():
    """Test 20: GET /api/admin/stats without token should return 401"""
    try:
        response = requests.get(f"{API_URL}/admin/stats", timeout=10)
        
        if response.status_code != 401:
            return log_test("Admin stats (unauthorized)", False, 
                          f"Expected 401, got {response.status_code}")
        
        return log_test("Admin stats (unauthorized)", True, 
                       "Correctly returned 401")
    except Exception as e:
        return log_test("Admin stats (unauthorized)", False, str(e))

def main():
    """Run all backend tests"""
    print("=" * 80)
    print("SWATHI GUDIYATTAM TEXTILES - BACKEND API TEST SUITE")
    print("=" * 80)
    print(f"\nBase URL: {BASE_URL}")
    print(f"API URL: {API_URL}")
    print(f"Admin Password: {ADMIN_PASSWORD}")
    print("\n" + "=" * 80)
    
    results = []
    
    # Test sequence as per test plan
    print("\n### ADMIN AUTHENTICATION ###")
    results.append(test_admin_login_success())
    results.append(test_admin_login_failure())
    
    print("\n### CATEGORIES - PUBLIC ACCESS ###")
    results.append(test_get_categories_active())
    results.append(test_get_categories_include_inactive())
    
    print("\n### CATEGORIES - TOGGLE ACTIVE/INACTIVE ###")
    results.append(test_category_toggle_inactive())
    results.append(test_products_filter_inactive_category())
    results.append(test_category_toggle_active())
    
    print("\n### CATEGORIES - CRUD OPERATIONS ###")
    results.append(test_create_custom_category())
    results.append(test_delete_custom_category())
    results.append(test_delete_seed_category_fails())
    results.append(test_category_unauthorized())
    
    print("\n### ORDERS ###")
    results.append(test_create_order())
    results.append(test_get_order_by_id())
    results.append(test_get_orders_list_unauthorized())
    results.append(test_get_orders_list_authorized())
    results.append(test_update_order_status())
    
    print("\n### PRODUCTS ###")
    results.append(test_create_product())
    results.append(test_delete_product())
    
    print("\n### ADMIN STATS ###")
    results.append(test_admin_stats())
    results.append(test_admin_stats_unauthorized())
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    passed = sum(results)
    total = len(results)
    print(f"\nTotal Tests: {total}")
    print(f"Passed: {passed}")
    print(f"Failed: {total - passed}")
    print(f"Success Rate: {(passed/total*100):.1f}%")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} TEST(S) FAILED")
        return 1

if __name__ == "__main__":
    sys.exit(main())
