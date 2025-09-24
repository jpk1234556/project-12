from rest_framework import viewsets, permissions, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Q

from .models import Guardian, Student, Sponsor, Sponsorship, EducationProgress
from .serializers import (
    GuardianSerializer, StudentSerializer, SponsorSerializer,
    SponsorshipSerializer, EducationProgressSerializer
)
from .permissions import IsAdmin


class GuardianViewSet(viewsets.ModelViewSet):
    queryset = Guardian.objects.all().order_by('id')
    serializer_class = GuardianSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'phone', 'email']
    ordering_fields = ['first_name', 'last_name', 'status']

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'guardian_profile') and user.guardian_profile:
            return Guardian.objects.filter(id=user.guardian_profile.id)
        return super().get_queryset()


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related('guardian').all().order_by('id')
    serializer_class = StudentSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'guardian__first_name', 'guardian__last_name']
    ordering_fields = ['first_name', 'last_name', 'created_at']

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'is_admin', None) and user.is_admin():
            return super().get_queryset()
        # Sponsors see only their sponsored students
        if hasattr(user, 'sponsor_profile') and user.sponsor_profile:
            student_ids = Sponsorship.objects.filter(sponsor=user.sponsor_profile).values_list('student_id', flat=True)
            return Student.objects.filter(id__in=student_ids)
        # Guardians see only their children
        if hasattr(user, 'guardian_profile') and user.guardian_profile:
            return Student.objects.filter(guardian=user.guardian_profile)
        # Default to none
        return Student.objects.none()

    @action(detail=True, methods=['get'])
    def progress(self, request, pk=None):
        qs = EducationProgress.objects.filter(student_id=pk).order_by('-year', 'term')
        ser = EducationProgressSerializer(qs, many=True)
        return Response(ser.data)


class SponsorViewSet(viewsets.ModelViewSet):
    queryset = Sponsor.objects.all().order_by('id')
    serializer_class = SponsorSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['organization_name', 'contact_name', 'email']
    ordering_fields = ['organization_name']

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'is_admin', None) and user.is_admin():
            return super().get_queryset()
        if hasattr(user, 'sponsor_profile') and user.sponsor_profile:
            return Sponsor.objects.filter(id=user.sponsor_profile.id)
        return Sponsor.objects.none()


class SponsorshipViewSet(viewsets.ModelViewSet):
    queryset = Sponsorship.objects.select_related('student', 'sponsor').all().order_by('-start_date')
    serializer_class = SponsorshipSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student__first_name', 'student__last_name', 'sponsor__organization_name']
    ordering_fields = ['start_date', 'status']

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'is_admin', None) and user.is_admin():
            return super().get_queryset()
        if hasattr(user, 'sponsor_profile') and user.sponsor_profile:
            return Sponsorship.objects.filter(sponsor=user.sponsor_profile)
        return Sponsorship.objects.none()


class EducationProgressViewSet(viewsets.ModelViewSet):
    queryset = EducationProgress.objects.select_related('student').all().order_by('-created_at')
    serializer_class = EducationProgressSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student__first_name', 'student__last_name', 'level', 'year', 'term']
    ordering_fields = ['year', 'term', 'created_at']

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'is_admin', None) and user.is_admin():
            return super().get_queryset()
        if hasattr(user, 'sponsor_profile') and user.sponsor_profile:
            student_ids = Sponsorship.objects.filter(sponsor=user.sponsor_profile).values_list('student_id', flat=True)
            return EducationProgress.objects.filter(student_id__in=student_ids)
        if hasattr(user, 'guardian_profile') and user.guardian_profile:
            return EducationProgress.objects.filter(student__guardian=user.guardian_profile)
        return EducationProgress.objects.none()
