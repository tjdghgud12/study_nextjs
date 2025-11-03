import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage } from "../../components/ui/avatar";

const AvartarCard = ({ name, phone, email, avatarUrl }: { name: string; phone: string; email: string; avatarUrl: string }): React.ReactElement => {
  return (
    <Card className="w-[200px] gap-0 flex-row py-2 lg:w-[250px]">
      <Avatar className="size-10 my-auto m-3 lg:size-12">
        <AvatarImage src={avatarUrl} />
      </Avatar>
      <div className="flex-1 my-auto min-w-0 pr-2">
        <CardContent className="w-full flex flex-col px-0">
          <h1 className="w-full text-center truncate">{name}</h1>
          <p className="w-full text-center truncate">{phone}</p>
          <p className="w-full text-center truncate">{email}</p>
        </CardContent>
      </div>
    </Card>
  );
};

export default AvartarCard;
