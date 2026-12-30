import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import Cookies from 'js-cookie';
import { AuthService } from '../../core/services/auth.service';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    Cookies.remove('token', { path: '/' });
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    Cookies.remove('token', { path: '/' });
  });

  function setRoles(roles: string[]): void {
    const payload = btoa(JSON.stringify({ realm_access: { roles } }));
    Cookies.set('token', `header.${payload}.signature`, { path: '/' });
  }

  function renderSidebar(): HTMLElement {
    fixture = TestBed.createComponent(Sidebar);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows Administration for an ADMIN user', () => {
    setRoles(['ADMIN']);

    const sidebar = renderSidebar();

    expect(sidebar.textContent).toContain('Administration');
    expect(sidebar.textContent).toContain('Notifications');
  });

  it('hides Administration for a user without the ADMIN role', () => {
    setRoles(['MANAGER']);

    const sidebar = renderSidebar();

    expect(sidebar.textContent).not.toContain('Administration');
    expect(sidebar.textContent).not.toContain('Notifications');
  });

  it('hides Administration when the access token has no roles', () => {
    const sidebar = renderSidebar();

    expect(sidebar.textContent).not.toContain('Administration');
  });

  it('logs out and navigates to login when Logout is clicked', async () => {
    const logout = vi.spyOn(AuthService.prototype, 'logout').mockResolvedValue();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const sidebar = renderSidebar();

    sidebar.querySelector<HTMLButtonElement>('.status-line')?.click();
    await fixture.whenStable();

    expect(logout).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
