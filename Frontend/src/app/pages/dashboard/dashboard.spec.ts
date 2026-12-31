import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardService } from '../../core/services/dashboard.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [{
        provide: DashboardService,
        useValue: {
          getDashboardData: vi.fn().mockResolvedValue({
            statistics: {
              countCritique: 0,
              nbReservoirs: 2,
              totalCapacity: 200,
              totalCurrentLevel: 25,
              totalVolumeAtribue: 0,
              NbRegion: 0,
            },
            reservoirs: [
              { id: 1, nom: 'Reservoir One', localisation: 'North', capacite: 100, niveauActuel: 10, statut: 'NORMAL' },
              { id: 2, nom: 'Reservoir Two', localisation: 'South', capacite: 100, niveauActuel: 15, statut: 'NORMAL' },
            ],
            measurements: [],
            regions: [],
            plans: [],
          }),
        },
      }],
    }).compileComponents();
  });

  it('counts reservoirs below the critical fill threshold even if the API count is zero', async () => {
    fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const criticalMetric = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.metric-card')]
      .find((card) => card.querySelector('.metric-label')?.textContent?.includes('Critical Reservoirs'));

    expect(criticalMetric?.querySelector('.metric-value')?.textContent?.trim()).toBe('2');
  });
});
