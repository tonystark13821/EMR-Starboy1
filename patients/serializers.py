from rest_framework import serializers
from django.contrib.auth import get_user_model

# 🟢 1. Import models from the current 'patients' app
from .models import Patient, Appointment, MedicalHistoryOption, AppointmentDocument

# 🟢 2. Import models from the new 'users' app
# We must import DoctorProfile and HospitalProfile from 'users', NOT 'patients'
from users.models import DoctorProfile, HospitalProfile

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'email']

class DoctorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorProfile
        fields = ['degree', 'contact_number', 'about']

class HospitalProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = HospitalProfile
        fields = '__all__'

class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = '__all__'

class MedicalHistoryOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicalHistoryOption
        fields = '__all__'

class AppointmentDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppointmentDocument
        fields = '__all__'

class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.first_name', read_only=True)
    patient_name = serializers.SerializerMethodField()
    documents = AppointmentDocumentSerializer(many=True, read_only=True) 

    class Meta:
        model = Appointment
        fields = '__all__'

    def get_patient_name(self, obj):
        if obj.patient:
            return f"{obj.patient.first_name} {obj.patient.last_name}"
        return "Unknown Patient"