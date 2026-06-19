import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewProfessionalsComponent } from './new-professionals.component';

describe('NewProfessionalsComponent', () => {
  let component: NewProfessionalsComponent;
  let fixture: ComponentFixture<NewProfessionalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewProfessionalsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NewProfessionalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
