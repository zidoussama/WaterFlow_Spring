import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import Cookies from 'js-cookie';
import { Appbar } from './appbar';

describe('Appbar', () => {
  let fixture: ComponentFixture<Appbar>;

  beforeEach(async () => {
    Cookies.remove('token', { path: '/' });
    await TestBed.configureTestingModule({
      imports: [Appbar],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    Cookies.remove('token', { path: '/' });
  });

  it('shows token-based profile details without search or notification controls', () => {
    const payload = btoa(JSON.stringify({
      given_name: 'Jane',
      family_name: 'Doe',
      realm_access: { roles: ['MANAGER'] },
    }));
    Cookies.set('token', `header.${payload}.signature`, { path: '/' });

    fixture = TestBed.createComponent(Appbar);
    fixture.detectChanges();
    const appbar = fixture.nativeElement as HTMLElement;

    expect(appbar.textContent).toContain('Jane Doe');
    expect(appbar.textContent).toContain('Manager');
    expect(appbar.querySelector('.avatar')?.textContent).toContain('JD');
    expect(appbar.querySelector('.search')).toBeNull();
    expect(appbar.querySelector('.notification')).toBeNull();
  });
});
