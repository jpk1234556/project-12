from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Roles(models.TextChoices):
        ADMIN = 'admin', 'Admin'
        SPONSOR = 'sponsor', 'Sponsor'
        GUARDIAN = 'guardian', 'Guardian'

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.ADMIN)
    organization = models.CharField(max_length=255, blank=True)

    def is_admin(self):
        return self.role == self.Roles.ADMIN

    def is_sponsor(self):
        return self.role == self.Roles.SPONSOR

    def is_guardian(self):
        return self.role == self.Roles.GUARDIAN
