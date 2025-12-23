from django.db import models
from django.conf import settings  # 🟢 Import settings to access Custom User

class Patient(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    date_of_birth = models.DateField(blank=True, null=True) # Made optional to avoid errors if missing
    gender = models.CharField(max_length=10, choices=[('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')])
    contact_number = models.CharField(max_length=15)
    address = models.TextField()
    medical_history = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class MedicalHistoryOption(models.Model):
    CATEGORY_CHOICES = [
        ('Complaint', 'Chief Complaint'),
        ('HOPI', 'History of Present Illness'),
        ('Past', 'Past History'),
        ('Family', 'Family History'),
        ('Negative', 'Negative History'),
        ('Bowel', 'Bowel Habits'),
        ('Bladder', 'Bladder Habits'),
        ('Sleep', 'Sleep'),
        ('Appetite', 'Appetite'),
        ('Physical', 'Physical Examination'),
        ('Systemic', 'Systemic Examination'),
        ('Diagnosis', 'Diagnosis'),
        ('Investigation', 'Investigation'),
    ]
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    text = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.category}: {self.text}"

class Appointment(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='appointments')
    
    # 🟢 FIX: Point to settings.AUTH_USER_MODEL instead of 'auth.User'
    doctor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='doctor_appointments')
    
    date = models.DateField()
    time = models.TimeField()
    reason = models.TextField()
    
    # --- 4. HISTORY TAKING ---
    chief_complaint = models.TextField(blank=True, null=True)
    hopi = models.TextField(blank=True, null=True)
    past_history = models.TextField(blank=True, null=True)
    family_history = models.TextField(blank=True, null=True)
    negative_history = models.TextField(blank=True, null=True)
    
    # Personal History
    bowel_habits = models.CharField(max_length=100, blank=True, null=True)
    bladder_habits = models.CharField(max_length=100, blank=True, null=True)
    sleep = models.CharField(max_length=100, blank=True, null=True)
    appetite = models.CharField(max_length=100, blank=True, null=True)

    # --- 5. GENERAL EXAMINATION (VITALS) ---
    temperature = models.CharField(max_length=20, blank=True, null=True) 
    pulse = models.CharField(max_length=10, blank=True, null=True)
    respiratory_rate = models.CharField(max_length=10, blank=True, null=True)
    spo2 = models.CharField(max_length=10, blank=True, null=True)
    blood_pressure = models.CharField(max_length=20, blank=True, null=True) 
    weight = models.CharField(max_length=10, blank=True, null=True)
    height = models.CharField(max_length=10, blank=True, null=True)
    bmi = models.CharField(max_length=10, blank=True, null=True) 

    # --- 6. PHYSICAL EXAMINATION ---
    pallor = models.CharField(max_length=100, blank=True, null=True)
    icterus = models.CharField(max_length=100, blank=True, null=True)
    cyanosis = models.CharField(max_length=100, blank=True, null=True)
    clubbing = models.CharField(max_length=100, blank=True, null=True)
    edema = models.CharField(max_length=100, blank=True, null=True)
    lymphadenopathy = models.CharField(max_length=100, blank=True, null=True)
    physical_other = models.TextField(blank=True, null=True) # Added for 'Other' findings

    # --- 7. SYSTEMIC EXAMINATION ---
    cns_exam = models.TextField(blank=True, null=True)
    cvs_exam = models.TextField(blank=True, null=True)
    rs_exam = models.TextField(blank=True, null=True)
    abdomen_exam = models.TextField(blank=True, null=True)

    # --- 8. LAB & DOCS ---
    lab_findings = models.TextField(blank=True, null=True)

    # --- 9. DIAGNOSIS ---
    provisional_diagnosis = models.TextField(blank=True, null=True)
    differential_diagnosis = models.TextField(blank=True, null=True)

    # --- 10. SUMMARY & NOTES ---
    auto_summary = models.TextField(blank=True, null=True)
    medical_notes = models.TextField(blank=True, null=True)

    status = models.CharField(max_length=20, default='Scheduled', choices=[
        ('Scheduled', 'Scheduled'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ])

    def __str__(self):
        return f"Appointment: {self.patient.first_name} on {self.date}"

# 🛑 NOTE: 'DoctorProfile' class is REMOVED from here because 
# we moved it to 'users/models.py'. Do not add it back here.

class AppointmentDocument(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name='documents')
    file = models.FileField(upload_to='appointment_docs/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    description = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Doc for Apt {self.appointment.id}"