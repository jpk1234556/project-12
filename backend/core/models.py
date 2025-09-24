from django.db import models
from django.conf import settings


class Guardian(models.Model):
    class Status(models.TextChoices):
        ALIVE = 'alive', 'Alive'
        DECEASED = 'deceased', 'Deceased'
        UNKNOWN = 'unknown', 'Unknown'

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.UNKNOWN)
    phone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='guardian_profile')

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Student(models.Model):
    class Gender(models.TextChoices):
        MALE = 'male', 'Male'
        FEMALE = 'female', 'Female'
        OTHER = 'other', 'Other'

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=Gender.choices, blank=True)
    background = models.TextField(blank=True)
    guardian = models.ForeignKey(Guardian, related_name='children', on_delete=models.SET_NULL, null=True, blank=True)
    guardian_status = models.CharField(max_length=20, choices=Guardian.Status.choices, default=Guardian.Status.UNKNOWN)
    photo = models.ImageField(upload_to='students/photos/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Sponsor(models.Model):
    organization_name = models.CharField(max_length=255)
    contact_name = models.CharField(max_length=255, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='sponsor_profile')

    def __str__(self):
        return self.organization_name


class Sponsorship(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        PAUSED = 'paused', 'Paused'
        ENDED = 'ended', 'Ended'

    student = models.ForeignKey(Student, related_name='sponsorships', on_delete=models.CASCADE)
    sponsor = models.ForeignKey(Sponsor, related_name='sponsorships', on_delete=models.CASCADE)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    currency = models.CharField(max_length=10, default='USD')

    class Meta:
        unique_together = ('student', 'sponsor', 'start_date')

    def __str__(self):
        return f"{self.sponsor} -> {self.student} ({self.status})"


class EducationProgress(models.Model):
    class Level(models.TextChoices):
        PRIMARY = 'primary', 'Primary'
        SECONDARY = 'secondary', 'Secondary'
        UNIVERSITY = 'university', 'University'

    class Term(models.TextChoices):
        T1 = 'T1', 'Term 1'
        T2 = 'T2', 'Term 2'
        T3 = 'T3', 'Term 3'
        SEM1 = 'SEM1', 'Semester 1'
        SEM2 = 'SEM2', 'Semester 2'

    student = models.ForeignKey(Student, related_name='education_progress', on_delete=models.CASCADE)
    level = models.CharField(max_length=20, choices=Level.choices)
    year = models.PositiveIntegerField()
    term = models.CharField(max_length=10, choices=Term.choices)
    score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    remarks = models.TextField(blank=True)
    attachment = models.FileField(upload_to='progress/attachments/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-year', 'term', '-created_at']
        unique_together = ('student', 'level', 'year', 'term')

    def __str__(self):
        return f"{self.student} {self.level} {self.year} {self.term}"
