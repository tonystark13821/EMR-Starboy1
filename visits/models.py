from django.db import models
from users.models import CustomUser, PatientProfile, DoctorProfile

class Appointment(models.Model):
    STATUS_CHOICES = (
        ('SCHEDULED', 'Scheduled'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    )

    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='appointments')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='appointments')
    
    # Who booked it? (Receptionist or Patient themselves)
    booked_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    reason = models.TextField(blank=True) # e.g. "Stomach pain"
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.patient.full_name} with {self.doctor.user.username}"