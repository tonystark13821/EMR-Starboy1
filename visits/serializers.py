from rest_framework import serializers
from .models import Appointment

class AppointmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        # '__all__' is a shortcut to include every field (patient, doctor, date, etc.)
        fields = '__all__'