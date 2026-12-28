
package com.example.demo.Listener;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.Dto.NiveauVarieEvent;
import com.example.demo.Models.PlanDistribution;
import com.example.demo.Models.Region;
import com.example.demo.Models.Status;
import com.example.demo.Repository.PlanDistributionRepository;
import com.example.demo.Repository.RegionRepository;

@Component
public class EventListner {

    @Autowired
    private PlanDistributionRepository planDistributionRepository;

    @Autowired
    private RegionRepository regionRepository;

    @RabbitListener(queues = "niveauVarie.q1")
    public void affiche(NiveauVarieEvent niveauVarieEvent) {
        // 1. Retrieve event information
        Long reservoirId = niveauVarieEvent.reservoirId();
        Double nouveauNiveau = niveauVarieEvent.nouveauNiveau();
        // 2. Retrieve all scheduled plans for this reservoir
        List<PlanDistribution> plansToRestrict =planDistributionRepository.findByReservoirIdAndStatus(reservoirId, Status.SHCEDULED);
        // 3. Calculate total scheduled volume
        Double volumeScheduled = plansToRestrict.stream()
            .mapToDouble(PlanDistribution::getVolumeAttribue)
            .sum();
        // 4. Check if scheduled volume exceeds the new reservoir level
        if (volumeScheduled > nouveauNiveau) {
            // 5. Retrieve each plan's associated region
            Map<PlanDistribution, Region> planRegions = new HashMap<>();
            for (PlanDistribution plan : plansToRestrict) {
                Region region = regionRepository
                    .findById(plan.getRegion().getId())
                    .orElseThrow(() ->
                        new RuntimeException("Region not found")
                    );
                planRegions.put(plan, region);
            }
            // 6. Sort plans by priority: LOW -> MEDIUM -> HIGH
            List<PlanDistribution> sortedPlans = plansToRestrict.stream()
                .sorted(Comparator.comparingInt(plan -> {
                    Region region = planRegions.get(plan);
                    return switch (region.getPriority()) {
                        case LOW -> 1;
                        case MEDIUM -> 2;
                        case HIGH -> 3;
                    };
                }))
                .toList();
            // 7. Restrict plans until the volume is acceptable
            for (PlanDistribution plan : sortedPlans) {

                if (volumeScheduled <= nouveauNiveau) {
                    break;
                }
                plan.setStatus(Status.RESTRECTED);
                volumeScheduled -= plan.getVolumeAttribue();
                planDistributionRepository.save(plan);
            }
        }
    }
}
