package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.model.Filiere;
import ma.fst.smartattend.domain.model.AcademicModule;
import ma.fst.smartattend.domain.model.Room;
import ma.fst.smartattend.infrastructure.persistence.FiliereJpaRepository;
import ma.fst.smartattend.infrastructure.persistence.ModuleJpaRepository;
import ma.fst.smartattend.infrastructure.persistence.SalleJpaRepository;
import org.springframework.stereotype.Service;

import java.util.List;


@Service
@RequiredArgsConstructor
public class AdminService {

    private final FiliereJpaRepository filiereRepository;
    private final ModuleJpaRepository moduleRepository;
    private final SalleJpaRepository salleRepository;

    // --- Gestion des Filieres ---
    public List<Filiere> getAllFilieres() {
        return filiereRepository.findAll();
    }

    public Filiere createFiliere(Filiere filiere) {
        return filiereRepository.save(filiere);
    }

    // --- Gestion des Modules (Utilise moduleRepository) ---
    public List<AcademicModule> getAllModules() {
        return moduleRepository.findAll();
    }

    public AcademicModule createModule(AcademicModule module) {
        return moduleRepository.save(module);
    }

    // --- Gestion des Salles (Utilise salleRepository) ---
    public List<Room> getAllSalles() {
        return salleRepository.findAll();
    }

    public Room createSalle(Room salle) {
        return salleRepository.save(salle);
    }
}