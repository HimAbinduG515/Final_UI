import { TestBed } from '@angular/core/testing';

import { SpState } from './sp-state';

describe('SpState', () => {
  let service: SpState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SpState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
