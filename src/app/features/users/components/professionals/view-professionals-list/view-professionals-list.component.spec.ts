import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewProfessionalsListComponent } from './view-professionals-list.component';

describe('ViewProfessionalsListComponent', () => {
  let component: ViewProfessionalsListComponent;
  let fixture: ComponentFixture<ViewProfessionalsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewProfessionalsListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewProfessionalsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
