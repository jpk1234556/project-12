from django.urls import path
from .views import admin_summary, sponsor_summary

urlpatterns = [
    path('admin-summary/', admin_summary, name='admin-summary'),
    path('sponsor-summary/', sponsor_summary, name='sponsor-summary'),
]
