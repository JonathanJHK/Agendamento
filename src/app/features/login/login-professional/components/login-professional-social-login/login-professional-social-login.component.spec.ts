import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginProfessionalSocialLoginComponent } from './login-professional-social-login.component';

describe('LoginProfessionalSocialLoginComponent', () => {
  let component: LoginProfessionalSocialLoginComponent;
  let fixture: ComponentFixture<LoginProfessionalSocialLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginProfessionalSocialLoginComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginProfessionalSocialLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
