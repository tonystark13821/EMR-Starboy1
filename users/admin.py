from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, DoctorProfile, PatientProfile

# This puts the "Users" table on your dashboard
admin.site.register(CustomUser, UserAdmin)

# This puts the "Doctors" and "Patients" tables on your dashboard
admin.site.register(DoctorProfile)
admin.site.register(PatientProfile)