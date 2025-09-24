from rest_framework import serializers
from .models import Guardian, Student, Sponsor, Sponsorship, EducationProgress


class GuardianSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guardian
        fields = '__all__'


class StudentSerializer(serializers.ModelSerializer):
    guardian = GuardianSerializer(read_only=True)
    guardian_id = serializers.PrimaryKeyRelatedField(
        queryset=Guardian.objects.all(), source='guardian', write_only=True, allow_null=True, required=False
    )

    class Meta:
        model = Student
        fields = [
            'id', 'first_name', 'last_name', 'dob', 'gender', 'background',
            'guardian', 'guardian_id', 'guardian_status', 'photo', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SponsorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sponsor
        fields = '__all__'


class SponsorshipSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sponsorship
        fields = '__all__'


class EducationProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = EducationProgress
        fields = '__all__'
