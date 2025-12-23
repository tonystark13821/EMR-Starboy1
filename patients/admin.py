from django.contrib import admin
from .models import Patient, Appointment

# 1. Customize the Patient Admin
class PatientAdmin(admin.ModelAdmin):  # <--- Fixed this line
    # This allows us to search for patients by name or phone number
    search_fields = ['first_name', 'last_name', 'contact_number']
    # This shows these columns in the list view
    list_display = ['first_name', 'last_name', 'contact_number', 'gender']

# 2. Customize the Appointment Admin
class AppointmentAdmin(admin.ModelAdmin): # <--- Fixed this line too
    # This turns the "Patient" dropdown into a Search Box!
    autocomplete_fields = ['patient']
    # Show date and time in the list
    list_display = ['patient', 'date', 'time', 'status']

# 3. Register them with the custom settings
admin.site.register(Patient, PatientAdmin)
admin.site.register(Appointment, AppointmentAdmin)