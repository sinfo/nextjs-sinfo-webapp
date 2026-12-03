import Image from "next/image";
import RedeemCode from "@/components/cupons/RedeemCode";

interface DiscountCardProps {
  discount: DiscountCode & {
    companyData?: Company;
  };
}

export default function DiscountCard({ discount }: DiscountCardProps) {
  return (
    <div className="h-full w-full max-w-[320px] sm:max-w-none">
      <div className="flex h-full min-h-[220px] w-full flex-col justify-between rounded-md bg-white p-3 shadow-md transition hover:bg-slate-50 dark:bg-gray-800 dark:hover:bg-gray-700">
        <div className="flex h-full flex-col justify-between">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-1">
            {discount.companyData?.img && (
              <Image
                src={discount.companyData.img}
                alt={`${discount.companyData?.name || "Company"} logo`}
                width={240}
                height={168}
                className="h-24 w-full object-contain dark:bg-white dark:rounded-md"
              />
            )}
            <p className="text-sm font-semibold leading-tight line-clamp-2">
              {discount.description}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1 text-center">
              {discount.companyData?.name || "Company"}
            </p>
            {/* TODO: use formatDiscountExpireDate from utils once API sends real expiration dates. */}
          </div>

          <div className="mt-3">
            <RedeemCode code={discount.code} />
          </div>
        </div>
      </div>
    </div>
  );
}
