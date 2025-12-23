from django.contrib import admin
from django.urls import path

# Import views from the 'patients' app
from patients.views import (
    custom_login,          
    get_patients, 
    get_patient_details, 
    create_appointment, 
    get_appointments, 
    get_appointment_details,
    register_staff,
    get_staff_list,
    delete_staff,
    toggle_admin_status,
    rename_staff,
    update_display_name,   
    admin_change_password,
    get_user_profile,
    update_user_profile,
    get_history_options,        
    add_history_option,         
    upload_appointment_document 
)

# 🟢 IMPORT THE VIEW FROM THE USERS APP
from users.views import HospitalProfileView

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # --- AUTHENTICATION ---
    path('api/login/', custom_login, name='custom_login'),
    
    # --- STAFF MANAGEMENT ---
    path('api/register-staff/', register_staff, name='register_staff'),
    path('api/staff/', get_staff_list, name='get_staff_list'),
    path('api/staff/<int:pk>/', delete_staff, name='delete_staff'),
    path('api/staff/<int:pk>/promote/', toggle_admin_status, name='toggle_admin_status'),
    path('api/staff/<int:pk>/rename/', rename_staff, name='rename_staff'),
    
    # GOD MODE PATHS (For Super Admin "starboy2121")
    path('api/staff/<int:pk>/update-name/', update_display_name, name='update_display_name'),
    path('api/staff/<int:pk>/change-password/', admin_change_password, name='admin_change_password'),

    # --- PATIENTS ---
    path('api/patients/', get_patients, name='get_patients'),
    path('api/patients/<int:pk>/', get_patient_details, name='get_patient_details'),

    # --- APPOINTMENTS ---
    path('api/appointments/', get_appointments, name='get_appointments'),             
    path('api/appointments/create/', create_appointment, name='create_appointment'),  
    path('api/appointments/<int:pk>/', get_appointment_details, name='get_appointment_details'),
    
    # FILE UPLOAD
    path('api/appointments/upload/', upload_appointment_document, name='upload_appointment_document'),

    # --- PROFILE ---
    path('api/profile/<int:pk>/', get_user_profile, name='get_user_profile'),
    path('api/profile/<int:pk>/update/', update_user_profile, name='update_user_profile'),

    # --- MEDICAL HISTORY OPTIONS ---
    path('api/history-options/', get_history_options, name='get_history_options'),
    path('api/history-options/add/', add_history_option, name='add_history_option'),

    # 🟢 NEW: HOSPITAL SETTINGS ROUTE
    path('api/hospital-profile/', HospitalProfileView.as_view(), name='hospital-profile'),
]