import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VNav } from './v-nav';

describe('VNav', () => {
  let component: VNav;
  let fixture: ComponentFixture<VNav>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VNav],
    }).compileComponents();

    fixture = TestBed.createComponent(VNav);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
