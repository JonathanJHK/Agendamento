import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginProfessionalForgotPasswordComponent } from './login-professional-forgot-password.component';

describe('LoginProfessionalForgotPasswordComponent', () => {
  let component: LoginProfessionalForgotPasswordComponent;
  let fixture: ComponentFixture<LoginProfessionalForgotPasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginProfessionalForgotPasswordComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginProfessionalForgotPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
