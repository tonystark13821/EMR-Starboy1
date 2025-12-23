from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.parsers import MultiPartParser, FormParser 
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.contrib.auth import authenticate, get_user_model

# 🟢 CRITICAL FIX: Use the Custom User Model
User = get_user_model()

# 🟢 UPDATE: Import Patient-related models from local app
from .models import Patient, Appointment, MedicalHistoryOption, AppointmentDocument

# 🟢 UPDATE: Import DoctorProfile from the 'users' app
from users.models import DoctorProfile

# Import Serializers
from .serializers import (
    PatientSerializer, 
    AppointmentSerializer, 
    UserSerializer, 
    DoctorProfileSerializer, 
    MedicalHistoryOptionSerializer,
    AppointmentDocumentSerializer
)

# --------------------------
# AUTHENTICATION VIEW
# --------------------------

@api_view(['POST'])
@permission_classes([AllowAny])
def custom_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    
    if user:
        token, _ = Token.objects.get_or_create(user=user)
        
        # Determine Role based on flags
        if user.username == 'starboy2121':
            role = 'Super Admin Doctor' 
        elif user.is_superuser:
            role = 'Admin Doctor'
        elif user.is_staff:
            role = 'Doctor'
        else:
            role = 'Receptionist'
        
        # Get Display Name
        display_name = user.first_name if user.first_name else user.username
        
        return Response({
            'token': token.key,
            'role': role,
            'username': user.username,
            'display_name': display_name,
            'is_admin': user.is_superuser,
            'user_id': user.id,
            'user_id_int': user.id 
        })
    else:
        return Response({'error': 'Invalid Credentials'}, status=400)


# --------------------------
# PATIENT VIEWS
# --------------------------

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def get_patients(request):
    if request.method == 'GET':
        # Fetch patients sorted by creation date
        patients = Patient.objects.all().order_by('-created_at')
        serializer = PatientSerializer(patients, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = PatientSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def get_patient_details(request, pk):
    try:
        patient = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return Response({'error': 'Patient not found'}, status=404)

    if request.method == 'GET':
        serializer = PatientSerializer(patient)
        data = serializer.data
        # Get recent appointments for this patient
        patient_appointments = Appointment.objects.filter(patient=patient).order_by('-date', '-time')
        appointment_serializer = AppointmentSerializer(patient_appointments, many=True)
        data['appointments'] = appointment_serializer.data
        return Response(data)

    elif request.method == 'PUT':
        serializer = PatientSerializer(patient, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        # Security: Receptionists cannot delete
        if not (request.user.is_staff or request.user.is_superuser):
             return Response({'error': 'Permission Denied: Only Doctors can delete patients.'}, status=403)
        
        patient.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------
# APPOINTMENT VIEWS
# --------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_appointment(request):
    serializer = AppointmentSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_appointments(request):
    appointments = Appointment.objects.all().order_by('-date', '-time')
    serializer = AppointmentSerializer(appointments, many=True)
    return Response(serializer.data)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def get_appointment_details(request, pk):
    try:
        appointment = Appointment.objects.get(pk=pk)
    except Appointment.DoesNotExist:
        return Response({'error': 'Appointment not found'}, status=404)

    if request.method == 'GET':
        serializer = AppointmentSerializer(appointment)
        return Response(serializer.data)

    elif request.method == 'PUT':
        # partial=True allows updating specific fields
        serializer = AppointmentSerializer(appointment, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        appointment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------
# STAFF MANAGEMENT
# --------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated]) 
def register_staff(request):
    if not request.user.is_superuser:
        return Response({'error': 'Permission Denied: Only Admins can add staff.'}, status=403)

    username = request.data.get('username')
    password = request.data.get('password')
    role = request.data.get('role') 
    display_name = request.data.get('display_name')

    if not username or not password or not role:
        return Response({'error': 'Please provide all fields'}, status=400)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already taken'}, status=400)

    try:
        user = User.objects.create_user(username=username, password=password)
        
        if display_name:
            user.first_name = display_name
        
        # Set Role flags
        if role == 'Doctor':
            user.is_staff = True      
            user.is_superuser = False 
        elif role == 'Admin' or role == 'Admin Doctor':
            user.is_staff = True
            user.is_superuser = True
        else:
            # Receptionist
            user.is_staff = False
            user.is_superuser = False
            
        user.save()
        
        # Auto-create profile for new staff
        DoctorProfile.objects.create(user=user)

        return Response({'message': f'New {role} account created successfully!'})
        
    except Exception as e:
        return Response({'error': str(e)}, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_staff_list(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return Response({'error': 'Unauthorized'}, status=403)
    
    users = User.objects.all().values('id', 'username', 'first_name', 'is_superuser', 'is_staff')
    
    formatted_data = []
    for u in users:
        if u['username'] == 'starboy2121':
            role = "Super Admin Doctor"
        elif u['is_superuser']:
            role = "Admin Doctor" 
        elif u['is_staff']:
            role = "Doctor"       
        else:
            role = "Receptionist"
            
        d_name = u['first_name'] if u['first_name'] else u['username']

        formatted_data.append({
            'id': u['id'],
            'username': u['username'],
            'display_name': d_name, 
            'role': role,
            'is_superuser': u['is_superuser'],
            'is_staff': u['is_staff']
        })
        
    return Response(formatted_data)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_staff(request, pk):
    if request.user.username != 'starboy2121':
        return Response({'error': 'Permission Denied: Only the Super Admin can delete staff.'}, status=403)
    
    try:
        user_to_delete = User.objects.get(pk=pk)
        if user_to_delete.id == request.user.id:
            return Response({'error': 'You cannot delete yourself!'}, status=400)
        user_to_delete.delete()
        return Response({'message': 'User deleted successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_admin_status(request, pk):
    if request.user.username != 'starboy2121':
        return Response({'error': 'Permission Denied'}, status=403)
    
    try:
        user = User.objects.get(pk=pk)
        if user.id == request.user.id: return Response({'error': 'Cannot change own status'}, 400)
        
        # Logic: Doctors (is_staff=True) can be promoted to Superuser
        if not user.is_staff and not user.is_superuser:
             return Response({'error': 'Only Doctors can be promoted.'}, 400)

        if user.is_superuser:
            user.is_superuser = False
            action = "Demoted"
        else:
            user.is_superuser = True 
            action = "Promoted"
            
        user.save()
        return Response({'message': f'Success: {action}'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, 404)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def rename_staff(request, pk):
    if request.user.username != 'starboy2121':
        return Response({'error': 'Permission Denied'}, status=403)
    try:
        user = User.objects.get(pk=pk)
        new_username = request.data.get('username')
        if not new_username: return Response({'error': 'Required'}, 400)
        if User.objects.filter(username=new_username).exists(): return Response({'error': 'Taken'}, 400)
        user.username = new_username
        user.save()
        return Response({'message': 'Username updated'})
    except User.DoesNotExist: return Response({'error': 'Not found'}, 404)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_display_name(request, pk):
    if request.user.username != 'starboy2121':
        return Response({'error': 'Permission Denied'}, status=403)
    try:
        user = User.objects.get(pk=pk)
        new_name = request.data.get('display_name')
        if not new_name: return Response({'error': 'Name cannot be empty'}, status=400)
        
        user.first_name = new_name
        user.save()
        return Response({'message': 'Display name updated successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def admin_change_password(request, pk):
    if request.user.username != 'starboy2121':
        return Response({'error': 'Permission Denied'}, status=403)
    try:
        user = User.objects.get(pk=pk)
        new_password = request.data.get('password')
        
        if not new_password or len(new_password) < 4:
            return Response({'error': 'Password too short (min 4 chars)'}, status=400)
            
        user.set_password(new_password)
        user.save()
        return Response({'message': 'Password changed successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)

# --------------------------
# PROFILE VIEWS
# --------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_profile(request, pk):
    try:
        user = User.objects.get(pk=pk)
        
        if user.username == 'starboy2121': role_name = "Super Admin Doctor"
        elif user.is_superuser: role_name = "Admin Doctor"
        elif user.is_staff: role_name = "Doctor"
        else: role_name = "Receptionist"

        # Ensure DoctorProfile exists
        profile, created = DoctorProfile.objects.get_or_create(user=user)
        profile_data = DoctorProfileSerializer(profile).data

        return Response({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'role_name': role_name,
            'profile': profile_data
        })
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, 404)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_user_profile(request, pk):
    # Only allow user to edit own profile (or super admin)
    if str(request.user.id) != str(pk) and request.user.username != 'starboy2121':
         return Response({'error': 'Permission Denied: You can only edit your own profile.'}, 403)

    try:
        user = User.objects.get(pk=pk)
        
        if 'display_name' in request.data:
            user.first_name = request.data['display_name']
            user.save()

        profile, created = DoctorProfile.objects.get_or_create(user=user)
        
        profile.degree = request.data.get('degree', profile.degree)
        profile.contact_number = request.data.get('contact_number', profile.contact_number)
        profile.about = request.data.get('about', profile.about)
        profile.save()

        return Response({'message': 'Profile Updated Successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, 404)

# --------------------------
# MEDICAL HISTORY OPTIONS API
# --------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_history_options(request):
    options = MedicalHistoryOption.objects.all()
    serializer = MedicalHistoryOptionSerializer(options, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_history_option(request):
    category = request.data.get('category')
    text = request.data.get('text')
    
    if not category or not text:
        return Response({'error': 'Category and Text required'}, status=400)

    option, created = MedicalHistoryOption.objects.get_or_create(
        category=category, 
        text=text
    )
    
    if created:
        return Response({'message': 'Option added', 'id': option.id}, status=201)
    else:
        return Response({'message': 'Option already exists', 'id': option.id}, status=200)

# --------------------------
# FILE UPLOAD API
# --------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_appointment_document(request):
    """
    Handles file uploads for a specific appointment.
    """
    parser_classes = (MultiPartParser, FormParser)
    
    file_obj = request.FILES.get('file')
    appointment_id = request.data.get('appointment')
    
    if not file_obj or not appointment_id:
        return Response({'error': 'File and Appointment ID required'}, status=400)

    try:
        appointment = Appointment.objects.get(pk=appointment_id)
        doc = AppointmentDocument.objects.create(
            appointment=appointment,
            file=file_obj,
            description=request.data.get('description', '')
        )
        return Response(AppointmentDocumentSerializer(doc).data, status=201)
    except Appointment.DoesNotExist:
        return Response({'error': 'Appointment not found'}, status=404)
    except Exception as e:
        return Response({'error': str(e)}, status=500)