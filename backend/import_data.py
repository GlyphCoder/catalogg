#!/usr/bin/env python
import os
import sys
import django
import json

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'catalog_project.settings')
django.setup()

from products.models import Category, Product, ProductImage
from django.core.files import File
from django.core.files.temp import NamedTemporaryFile
import shutil

def import_data():
    # Create categories
    categories = {
        'module': 'Control Modules',
        'ecu': 'ECUs',
        'sensor': 'Sensors',
        'pump': 'Pumps'
    }
    
    category_objects = {}
    for slug, name in categories.items():
        cat, created = Category.objects.get_or_create(
            slug=slug,
            defaults={'name': name}
        )
        category_objects[slug] = cat
        print(f"Category: {name} - {'Created' if created else 'Exists'}")
    
    # Read products.json
    with open('products.json', 'r') as f:
        products_data = json.load(f)
    
    # Import products
    for product_data in products_data:
        category = category_objects.get(product_data['category'])
        if not category:
            print(f"Skipping {product_data['name']} - category not found")
            continue
            
        product, created = Product.objects.get_or_create(
            part_number=product_data['partNumber'],
            defaults={
                'name': product_data['name'],
                'description': product_data['description'],
                'company': product_data['company'] or '',
                'category': category,
                'stock': 10  # Default stock
            }
        )
        
        if created:
            print(f"Product created: {product.name}")
        else:
            print(f"Product exists: {product.name}")
        
        # Handle images
        if product_data.get('images'):
            for image_name in product_data['images']:
                image_path = f"../images/{image_name}"
                if os.path.exists(image_path):
                    # Create ProductImage
                    with open(image_path, 'rb') as img_file:
                        img_temp = NamedTemporaryFile(delete=True)
                        img_temp.write(img_file.read())
                        img_temp.flush()
                        
                        ProductImage.objects.get_or_create(
                            product=product,
                            image=File(img_temp, name=image_name),
                            defaults={'alt_text': product.name}
                        )
                    print(f"  Image added: {image_name}")
                else:
                    print(f"  Image not found: {image_path}")

if __name__ == '__main__':
    import_data()
    print("Data import completed!")

