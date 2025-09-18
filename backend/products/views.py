from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from .models import Product, Category, Inquiry
from users.models import UserProfile
import json
from django.db import models

def product_list(request):
    products = Product.objects.all().prefetch_related('images')
    categories = Category.objects.all()
    
    # Search functionality
    search_query = request.GET.get('search', '')
    if search_query:
        products = products.filter(
            models.Q(name__icontains=search_query) |
            models.Q(part_number__icontains=search_query) |
            models.Q(description__icontains=search_query)
        )
    
    # Filter by category
    category_slug = request.GET.get('category', '')
    if category_slug:
        products = products.filter(category__slug=category_slug)
    
    context = {
        'products': products,
        'categories': categories,
        'search_query': search_query,
        'selected_category': category_slug,
    }
    return render(request, 'products/product_list.html', context)

def product_detail(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    context = {
        'product': product,
    }
    return render(request, 'products/product_detail.html', context)

@login_required
def admin_dashboard(request):
    if not request.user.is_staff:
        messages.error(request, 'Access denied. Admin privileges required.')
        return redirect('product_list')
    
    products = Product.objects.all()
    inquiries = Inquiry.objects.all().order_by('-created_at')
    total_products = products.count()
    total_inquiries = inquiries.count()
    
    context = {
        'products': products,
        'inquiries': inquiries,
        'total_products': total_products,
        'total_inquiries': total_inquiries,
    }
    return render(request, 'products/admin_dashboard.html', context)

@csrf_exempt
def submit_inquiry(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            name = data.get('name')
            email = data.get('email')
            phone = data.get('phone')
            message = data.get('message')
            cart_items = data.get('cart', [])
            
            # Create inquiry
            inquiry = Inquiry.objects.create(
                name=name,
                email=email,
                phone=phone,
                message=message,
                cart_items=cart_items
            )
            
            return JsonResponse({'success': True, 'message': 'Inquiry submitted successfully'})
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)})
    
    return JsonResponse({'success': False, 'error': 'Invalid request method'})

@login_required
def manage_products(request):
    if not request.user.is_staff:
        messages.error(request, 'Access denied. Admin privileges required.')
        return redirect('product_list')
    
    products = Product.objects.all()
    context = {
        'products': products,
    }
    return render(request, 'products/manage_products.html', context)