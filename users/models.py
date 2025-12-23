from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    ROLE_CHOICES = (
        ('SUPER_ADMIN', 'Super Admin'),
        ('DOCTOR', 'Doctor'),
        ('RECEPTIONIST', 'Receptionist'),
        ('PATIENT', 'Patient'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='PATIENT')

    def __str__(self):
        return self.username

class DoctorProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE)
    specialization = models.CharField(max_length=100)
    license_number = models.CharField(max_length=50)

    def __str__(self):
        return f"Dr. {self.user.username}"

class PatientProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, null=True, blank=True)
    uhid = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=255)
    
    # Medical Fields
    GENDER_CHOICES = (('M', 'Male'), ('F', 'Female'), ('O', 'Other'))
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, default='M')
    age = models.IntegerField(default=0)
    blood_group = models.CharField(max_length=5, blank=True)
    mobile_number = models.CharField(max_length=15)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} ({self.uhid})"

# 🟢 NEW MODEL FOR HOSPITAL SETTINGS
class HospitalProfile(models.Model):
    hospital_name = models.CharField(max_length=255, default="City Hospital")
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    contact_no = models.CharField(max_length=50, blank=True, null=True)
    
    # Default Doctor Details for Print Header
    default_dr_name = models.CharField(max_length=255, blank=True, null=True)
    default_dr_degree = models.CharField(max_length=255, blank=True, null=True)
    default_dr_reg = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return self.hospital_name