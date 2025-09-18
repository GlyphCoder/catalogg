from django.urls import path
from . import views

app_name = 'products'

urlpatterns = [
    path('', views.product_list, name='product_list'),
    path('product/<int:product_id>/', views.product_detail, name='product_detail'),
    path('admin-dashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('manage-products/', views.manage_products, name='manage_products'),
    path('submit-inquiry/', views.submit_inquiry, name='submit_inquiry'),
]
