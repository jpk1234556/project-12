from django.contrib import admin
from .models import Guardian, Student, Sponsor, Sponsorship, EducationProgress


@admin.register(Guardian)
class GuardianAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "status", "phone")
    search_fields = ("first_name", "last_name", "phone")
    list_filter = ("status",)


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "gender", "guardian", "guardian_status")
    search_fields = ("first_name", "last_name")
    list_filter = ("gender", "guardian_status")


@admin.register(Sponsor)
class SponsorAdmin(admin.ModelAdmin):
    list_display = ("organization_name", "contact_name", "email", "phone")
    search_fields = ("organization_name", "contact_name", "email")


@admin.register(Sponsorship)
class SponsorshipAdmin(admin.ModelAdmin):
    list_display = ("student", "sponsor", "status", "start_date", "end_date", "amount", "currency")
    search_fields = ("student__first_name", "student__last_name", "sponsor__organization_name")
    list_filter = ("status", "currency")


@admin.register(EducationProgress)
class EducationProgressAdmin(admin.ModelAdmin):
    list_display = ("student", "level", "year", "term", "score")
    search_fields = ("student__first_name", "student__last_name")
    list_filter = ("level", "year", "term")
