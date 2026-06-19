import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingApprovalProfessionalComponent } from './pending-approval-professional.component';

describe('PendingApprovalProfessionalComponent', () => {
  let component: PendingApprovalProfessionalComponent;
  let fixture: ComponentFixture<PendingApprovalProfessionalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingApprovalProfessionalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PendingApprovalProfessionalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
