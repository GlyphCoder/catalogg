from django.contrib import admin
from .models import Category, Product, ProductImage, Inquiry

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'part_number', 'category', 'company', 'stock', 'created_at']
    list_filter = ['category', 'company', 'created_at']
    search_fields = ['name', 'part_number', 'description']
    inlines = [ProductImageInline]

@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'phone', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'email', 'phone']
    readonly_fields = ['created_at']
