from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('campagins/', views.campaign, name='campaigns'),
    path('admin-dashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('admin-dashboard/edit/<int:campaign_id>/', views.edit_campaign, name='edit_campaign'),
    path('admin-dashboard/delete/<int:campaign_id>/', views.delete_campaign, name='delete_campaign'),
    path('admin-dashboard/results/change/', views.edit_results, name='edit_results'),
    path('admin-dashboard/edit-review/<int:review_id>/', views.edit_review, name='edit_review'),
    path('admin-dashboard/delete-review/<int:review_id>/', views.delete_review, name='delete_review'),
    path('admin-dashboard/delete-all-reviews/', views.delete_all_reviews, name='delete_all_reviews'),
]