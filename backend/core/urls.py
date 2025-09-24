from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import (
    GuardianViewSet, StudentViewSet, SponsorViewSet,
    SponsorshipViewSet, EducationProgressViewSet
)

router = DefaultRouter()
router.register(r'guardians', GuardianViewSet, basename='guardian')
router.register(r'students', StudentViewSet, basename='student')
router.register(r'sponsors', SponsorViewSet, basename='sponsor')
router.register(r'sponsorships', SponsorshipViewSet, basename='sponsorship')
router.register(r'progress', EducationProgressViewSet, basename='progress')

urlpatterns = [
    path('', include(router.urls)),
]
