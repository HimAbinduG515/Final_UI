import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Breadc } from './breadc';

describe('Breadc', () => {
  let component: Breadc;
  let fixture: ComponentFixture<Breadc>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Breadc],
    }).compileComponents();

    fixture = TestBed.createComponent(Breadc);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
