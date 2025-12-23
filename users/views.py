from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import HospitalProfile  # This works because models.py is in the same folder
from .serializers import HospitalProfileSerializer

class HospitalProfileView(APIView):
    permission_classes = [IsAuthenticated] 

    def get(self, request):
        # Get the first profile (ID=1) or create it if it doesn't exist
        profile, created = HospitalProfile.objects.get_or_create(id=1)
        serializer = HospitalProfileSerializer(profile)
        return Response(serializer.data)

    def post(self, request):
        # Update the existing profile (ID=1)
        profile, created = HospitalProfile.objects.get_or_create(id=1)
        serializer = HospitalProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)