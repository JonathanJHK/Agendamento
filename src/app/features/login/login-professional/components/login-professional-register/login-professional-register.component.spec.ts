import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginProfessionalRegisterComponent } from './login-professional-register.component';

describe('LoginProfessionalRegisterComponent', () => {
  let component: LoginProfessionalRegisterComponent;
  let fixture: ComponentFixture<LoginProfessionalRegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginProfessionalRegisterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginProfessionalRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
