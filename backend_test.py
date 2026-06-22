#!/usr/bin/env python3
"""
Backend API Test Suite for Swathi Gudiyattam Textiles
Tests all backend endpoints including NEW settings and SEO features
"""

import requests
import json
import sys
from typing import Dict, Any
import xml.etree.ElementTree as ET

# Load environment variables
import os
from dotenv import load_dotenv
load_dotenv('/app/.env')

BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://textile-depot.preview.emergentagent.com')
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

# ============================================================================
# NEW TESTS: SETTINGS ENDPOINTS
# ============================================================================

def test_get_settings_public():
    """Test 1 (NEW): GET /api/settings (no auth) -> 200 with all fields, no _id"""
    try:
        response = requests.get(f"{API_URL}/settings", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /api/settings (public)", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        
        # Check for _id field (should NOT be present)
        if '_id' in data:
            return log_test("GET /api/settings (public)", False, 
                          "_id field should not be exposed in public response")
        
        # Check required fields
        required_fields = [
            'site_name', 'tagline', 'default_title', 'default_description', 
            'default_keywords', 'default_robots', 'pages', 'business_name', 
            'business_phone', 'whatsapp_phone', 'business_email', 
            'address_line', 'address_city', 'address_state', 'schema_type'
        ]
        
        missing = [f for f in required_fields if f not in data]
        if missing:
            return log_test("GET /api/settings (public)", False, 
                          f"Missing required fields: {', '.join(missing)}")
        
        # Check pages is an object
        if not isinstance(data.get('pages'), dict):
            return log_test("GET /api/settings (public)", False, 
                          "pages field should be an object")
        
        return log_test("GET /api/settings (public)", True, 
                       f"Settings retrieved: site_name={data['site_name']}, tagline={data['tagline'][:50]}...")
    except Exception as e:
        return log_test("GET /api/settings (public)", False, str(e))

def test_put_settings_unauthorized():
    """Test 2 (NEW): PUT /api/settings without bearer -> 401"""
    try:
        response = requests.put(
            f"{API_URL}/settings",
            json={"tagline": "Test"},
            timeout=10
        )
        
        if response.status_code != 401:
            return log_test("PUT /api/settings (unauthorized)", False, 
                          f"Expected 401, got {response.status_code}")
        
        return log_test("PUT /api/settings (unauthorized)", True, 
                       "Correctly returned 401 Unauthorized")
    except Exception as e:
        return log_test("PUT /api/settings (unauthorized)", False, str(e))

def test_admin_login_success():
    """Test 3: POST /api/admin/login with correct password"""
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
                       f"Token received: {admin_token}")
    except Exception as e:
        return log_test("Admin login (correct password)", False, str(e))

def test_put_settings_deep_merge():
    """Test 4 (NEW): PUT /api/settings with Bearer token - deep merge test"""
    try:
        if not admin_token:
            return log_test("PUT /api/settings (deep merge)", False, 
                          "No admin token available")
        
        # First, get current settings to check pages.about.description
        get_response = requests.get(f"{API_URL}/settings", timeout=10)
        original_settings = get_response.json()
        original_about_desc = original_settings.get('pages', {}).get('about', {}).get('description', '')
        
        # Update with partial data
        update_data = {
            "tagline": "E2E test tagline",
            "pages": {
                "about": {
                    "title": "E2E About Title"
                }
            }
        }
        
        response = requests.put(
            f"{API_URL}/settings",
            json=update_data,
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("PUT /api/settings (deep merge)", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        
        # Check tagline updated
        if data.get('tagline') != "E2E test tagline":
            return log_test("PUT /api/settings (deep merge)", False, 
                          f"tagline not updated: got '{data.get('tagline')}'")
        
        # Check pages.about.title updated
        about_title = data.get('pages', {}).get('about', {}).get('title', '')
        if about_title != "E2E About Title":
            return log_test("PUT /api/settings (deep merge)", False, 
                          f"pages.about.title not updated: got '{about_title}'")
        
        # Check pages.about.description PRESERVED (deep merge)
        about_desc = data.get('pages', {}).get('about', {}).get('description', '')
        if not about_desc or about_desc != original_about_desc:
            return log_test("PUT /api/settings (deep merge)", False, 
                          f"pages.about.description not preserved. Original: '{original_about_desc}', Got: '{about_desc}'")
        
        # Check other top-level fields preserved (site_name should still exist)
        if 'site_name' not in data:
            return log_test("PUT /api/settings (deep merge)", False, 
                          "site_name field was wiped (should be preserved)")
        
        return log_test("PUT /api/settings (deep merge)", True, 
                       f"Deep merge successful: tagline updated, pages.about.title updated, pages.about.description preserved")
    except Exception as e:
        return log_test("PUT /api/settings (deep merge)", False, str(e))

def test_get_settings_reflects_update():
    """Test 5 (NEW): GET /api/settings reflects the update from step 4"""
    try:
        response = requests.get(f"{API_URL}/settings", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /api/settings (reflects update)", False, 
                          f"Expected 200, got {response.status_code}")
        
        data = response.json()
        
        # Check tagline
        if data.get('tagline') != "E2E test tagline":
            return log_test("GET /api/settings (reflects update)", False, 
                          f"tagline not persisted: got '{data.get('tagline')}'")
        
        # Check pages.about.title
        about_title = data.get('pages', {}).get('about', {}).get('title', '')
        if about_title != "E2E About Title":
            return log_test("GET /api/settings (reflects update)", False, 
                          f"pages.about.title not persisted: got '{about_title}'")
        
        return log_test("GET /api/settings (reflects update)", True, 
                       "Settings update persisted correctly")
    except Exception as e:
        return log_test("GET /api/settings (reflects update)", False, str(e))

def test_post_settings_reset():
    """Test 6 (NEW): POST /api/settings/reset with admin token"""
    try:
        if not admin_token:
            return log_test("POST /api/settings/reset", False, 
                          "No admin token available")
        
        response = requests.post(
            f"{API_URL}/settings/reset",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            return log_test("POST /api/settings/reset", False, 
                          f"Expected 200, got {response.status_code}: {response.text}")
        
        data = response.json()
        
        # Check tagline back to default
        expected_default = "Premium South Indian Sarees & Traditional Wear"
        if data.get('tagline') != expected_default:
            return log_test("POST /api/settings/reset", False, 
                          f"tagline not reset to default. Expected: '{expected_default}', Got: '{data.get('tagline')}'")
        
        return log_test("POST /api/settings/reset", True, 
                       f"Settings reset to defaults: tagline='{data.get('tagline')}'")
    except Exception as e:
        return log_test("POST /api/settings/reset", False, str(e))

def test_get_settings_after_reset():
    """Test 7 (NEW): GET /api/settings after reset - tagline back to default"""
    try:
        response = requests.get(f"{API_URL}/settings", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /api/settings (after reset)", False, 
                          f"Expected 200, got {response.status_code}")
        
        data = response.json()
        
        expected_default = "Premium South Indian Sarees & Traditional Wear"
        if data.get('tagline') != expected_default:
            return log_test("GET /api/settings (after reset)", False, 
                          f"tagline not back to default. Expected: '{expected_default}', Got: '{data.get('tagline')}'")
        
        return log_test("GET /api/settings (after reset)", True, 
                       "Settings correctly reflect default values after reset")
    except Exception as e:
        return log_test("GET /api/settings (after reset)", False, str(e))

# ============================================================================
# NEW TESTS: SEO SMOKE TESTS
# ============================================================================

def test_sitemap_xml():
    """Test 8 (NEW): GET /sitemap.xml -> 200, content-type application/xml, contains expected URLs"""
    try:
        response = requests.get(f"{BASE_URL}/sitemap.xml", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /sitemap.xml", False, 
                          f"Expected 200, got {response.status_code}")
        
        # Check content-type
        content_type = response.headers.get('content-type', '').lower()
        if 'xml' not in content_type:
            return log_test("GET /sitemap.xml", False, 
                          f"Expected content-type with 'xml', got '{content_type}'")
        
        # Parse XML
        try:
            root = ET.fromstring(response.text)
        except Exception as e:
            return log_test("GET /sitemap.xml", False, 
                          f"Failed to parse XML: {str(e)}")
        
        # Extract all <loc> URLs
        # Handle namespace
        ns = {'ns': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        locs = [loc.text for loc in root.findall('.//ns:loc', ns)]
        
        if not locs:
            # Try without namespace
            locs = [loc.text for loc in root.findall('.//loc')]
        
        # Check for expected URLs
        expected_paths = [
            '/',
            '/products',
            '/about',
            '/location',
            '/login',
            '/signup',
            '/products?category=silk-sarees',
            '/products/kanchipuram-pure-silk-saree-royal-purple'
        ]
        
        missing = []
        for path in expected_paths:
            found = any(path in loc for loc in locs)
            if not found:
                missing.append(path)
        
        if missing:
            return log_test("GET /sitemap.xml", False, 
                          f"Missing expected URLs: {', '.join(missing)}. Found {len(locs)} URLs total.")
        
        return log_test("GET /sitemap.xml", True, 
                       f"Sitemap valid with {len(locs)} URLs including all expected paths")
    except Exception as e:
        return log_test("GET /sitemap.xml", False, str(e))

def test_robots_txt():
    """Test 9 (NEW): GET /robots.txt -> 200, contains expected rules"""
    try:
        response = requests.get(f"{BASE_URL}/robots.txt", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /robots.txt", False, 
                          f"Expected 200, got {response.status_code}")
        
        content = response.text
        
        # Check for expected rules
        expected_rules = [
            'Disallow: /admin',
            'Disallow: /cart',
            'Disallow: /api/',
            f'Sitemap: {BASE_URL}/sitemap.xml'
        ]
        
        missing = []
        for rule in expected_rules:
            if rule not in content:
                missing.append(rule)
        
        if missing:
            return log_test("GET /robots.txt", False, 
                          f"Missing expected rules: {', '.join(missing)}")
        
        return log_test("GET /robots.txt", True, 
                       "robots.txt contains all expected rules")
    except Exception as e:
        return log_test("GET /robots.txt", False, str(e))

def test_about_page_seo():
    """Test 10 (NEW): GET /about -> 200, HTML contains SEO meta tags"""
    try:
        response = requests.get(f"{BASE_URL}/about", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET /about (SEO)", False, 
                          f"Expected 200, got {response.status_code}")
        
        html = response.text
        
        # Check for expected meta tags
        checks = [
            ('<title>', 'About', 'Swathi'),  # Title should contain "About" and "Swathi"
            ('meta name="description"', None, None),
            ('meta name="keywords"', None, None),
            ('meta name="robots" content="index, follow"', None, None),
            ('link rel="canonical" href', '/about', None),
            ('meta property="og:title"', None, None),
            ('meta property="og:image"', None, None),
        ]
        
        missing = []
        for check in checks:
            tag = check[0]
            if tag not in html:
                missing.append(tag)
            else:
                # Additional content checks
                if check[1] and check[1] not in html:
                    missing.append(f"{tag} (missing '{check[1]}')")
                if check[2] and check[2] not in html:
                    missing.append(f"{tag} (missing '{check[2]}')")
        
        if missing:
            return log_test("GET /about (SEO)", False, 
                          f"Missing or incomplete tags: {', '.join(missing)}")
        
        return log_test("GET /about (SEO)", True, 
                       "About page contains all required SEO meta tags")
    except Exception as e:
        return log_test("GET /about (SEO)", False, str(e))

def test_other_pages_canonical():
    """Test 11 (NEW): GET /location, /login, /signup, /products -> 200, each has canonical link"""
    try:
        pages = ['/location', '/login', '/signup', '/products']
        
        for page in pages:
            response = requests.get(f"{BASE_URL}{page}", timeout=10)
            
            if response.status_code != 200:
                return log_test(f"GET {page} (canonical)", False, 
                              f"Expected 200, got {response.status_code}")
            
            html = response.text
            
            # Check for canonical link pointing to the page
            if 'link rel="canonical"' not in html or page not in html:
                return log_test(f"GET {page} (canonical)", False, 
                              f"Missing canonical link for {page}")
        
        return log_test("GET pages (canonical links)", True, 
                       f"All pages ({', '.join(pages)}) have canonical links")
    except Exception as e:
        return log_test("GET pages (canonical links)", False, str(e))

def test_product_detail_seo():
    """Test 12 (NEW): GET /products/kanchipuram-pure-silk-saree-royal-purple -> 200, product SEO"""
    try:
        product_slug = 'kanchipuram-pure-silk-saree-royal-purple'
        response = requests.get(f"{BASE_URL}/products/{product_slug}", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET product detail (SEO)", False, 
                          f"Expected 200, got {response.status_code}")
        
        html = response.text
        
        # Check for product-specific SEO
        checks = [
            ('<title>', 'Swathi'),  # Title should contain product name and "Swathi"
            ('meta property="og:image"', 'unsplash', 'pexels'),  # OG image with unsplash or pexels URL
            ('application/ld+json', '"@type":"Product"', None),  # Product JSON-LD
        ]
        
        missing = []
        for check in checks:
            tag = check[0]
            if tag not in html:
                missing.append(tag)
            else:
                # Check for at least one of the content requirements
                if check[1] and check[2]:
                    if check[1] not in html and check[2] not in html:
                        missing.append(f"{tag} (missing '{check[1]}' or '{check[2]}')")
                elif check[1]:
                    if check[1] not in html:
                        missing.append(f"{tag} (missing '{check[1]}')")
        
        if missing:
            return log_test("GET product detail (SEO)", False, 
                          f"Missing or incomplete tags: {', '.join(missing)}")
        
        return log_test("GET product detail (SEO)", True, 
                       "Product detail page contains all required SEO elements")
    except Exception as e:
        return log_test("GET product detail (SEO)", False, str(e))

def test_custom_about_title_update():
    """Test 13 (NEW): Update pages.about.title via PUT, verify in HTML, then reset"""
    try:
        if not admin_token:
            return log_test("Custom about title update", False, 
                          "No admin token available")
        
        # Update pages.about.title
        update_data = {
            "pages": {
                "about": {
                    "title": "Custom About Test Title"
                }
            }
        }
        
        put_response = requests.put(
            f"{API_URL}/settings",
            json=update_data,
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if put_response.status_code != 200:
            return log_test("Custom about title update", False, 
                          f"PUT failed: {put_response.status_code}")
        
        # Check HTML reflects the change
        html_response = requests.get(f"{BASE_URL}/about", timeout=10)
        html = html_response.text
        
        if "Custom About Test Title" not in html:
            return log_test("Custom about title update", False, 
                          "Custom title not reflected in /about HTML")
        
        # Reset settings
        reset_response = requests.post(
            f"{API_URL}/settings/reset",
            headers={"Authorization": f"Bearer {admin_token}"},
            timeout=10
        )
        
        if reset_response.status_code != 200:
            return log_test("Custom about title update", False, 
                          f"Reset failed: {reset_response.status_code}")
        
        return log_test("Custom about title update", True, 
                       "Custom about title updated in HTML and reset successfully")
    except Exception as e:
        return log_test("Custom about title update", False, str(e))

# ============================================================================
# EXISTING REGRESSION TESTS
# ============================================================================

def test_admin_login_failure():
    """Regression: POST /api/admin/login wrong password -> 401"""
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
    """Regression: GET /api/categories returns active list"""
    try:
        response = requests.get(f"{API_URL}/categories", timeout=10)
        
        if response.status_code != 200:
            return log_test("GET categories (active)", False, 
                          f"Expected 200, got {response.status_code}")
        
        categories = response.json()
        if not isinstance(categories, list):
            return log_test("GET categories (active)", False, 
                          "Response is not a list")
        
        if len(categories) < 10:
            return log_test("GET categories (active)", False, 
                          f"Expected at least 10 categories, got {len(categories)}")
        
        return log_test("GET categories (active)", True, 
                       f"Received {len(categories)} active categories")
    except Exception as e:
        return log_test("GET categories (active)", False, str(e))

def test_category_toggle_inactive():
    """Regression: PUT /api/categories/silk-sarees {active:false}"""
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
    """Regression: GET /api/products filters out silk-sarees products"""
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
    """Regression: PUT /api/categories/silk-sarees {active:true} to restore"""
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

def test_create_order():
    """Regression: POST /api/orders (public) -> 200 with order_id"""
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
                "name": "Lakshmi Venkatesh",
                "email": "lakshmi.v@example.com",
                "phone": "9876543210",
                "address": "45 Anna Salai, Chennai, Tamil Nadu 600002"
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
    """Regression: GET /api/orders/{id} -> 200"""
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

def test_admin_stats():
    """Regression: GET /api/admin/stats with token -> 200"""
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
                       f"₹{data['total_revenue']} revenue")
    except Exception as e:
        return log_test("Admin stats", False, str(e))

def test_admin_stats_unauthorized():
    """Regression: GET /api/admin/stats without token -> 401"""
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
    
    # NEW TESTS: Settings Endpoints
    print("\n### NEW: SETTINGS ENDPOINTS ###")
    results.append(test_get_settings_public())
    results.append(test_put_settings_unauthorized())
    results.append(test_admin_login_success())
    results.append(test_put_settings_deep_merge())
    results.append(test_get_settings_reflects_update())
    results.append(test_post_settings_reset())
    results.append(test_get_settings_after_reset())
    
    # NEW TESTS: SEO Smoke Tests
    print("\n### NEW: SEO SMOKE TESTS ###")
    results.append(test_sitemap_xml())
    results.append(test_robots_txt())
    results.append(test_about_page_seo())
    results.append(test_other_pages_canonical())
    results.append(test_product_detail_seo())
    results.append(test_custom_about_title_update())
    
    # EXISTING REGRESSION TESTS
    print("\n### REGRESSION: EXISTING FUNCTIONALITY ###")
    results.append(test_admin_login_failure())
    results.append(test_get_categories_active())
    results.append(test_category_toggle_inactive())
    results.append(test_products_filter_inactive_category())
    results.append(test_category_toggle_active())
    results.append(test_create_order())
    results.append(test_get_order_by_id())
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
