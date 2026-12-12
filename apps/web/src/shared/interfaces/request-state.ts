/** Where a request is, as a query library reports it. */
export interface RequestState {
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}
