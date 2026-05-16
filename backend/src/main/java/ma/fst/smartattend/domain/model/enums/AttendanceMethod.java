package ma.fst.smartattend.domain.model.enums;

public enum AttendanceMethod {
    FACE_RECOGNITION, // Reconnaissance faciale automatique
    QR_CODE,          // Scan de QR Code (si tu l'ajoutes plus tard)
    MANUAL,           // Pointage manuel par le professeur
    RFID              // Badge (optionnel)
}