USE [PellekanNewProject]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- exec [GetPackageItemsList] N'aedc626b-c15b-4510-96cf-d2b14fa0fe64', 3, 7057, 2773941
ALTER PROCEDURE [dbo].[GetPackageItemsList] @Userid nvarchar(256), @gradeid int, @courseid int, @Examid int
AS
BEGIN

    select distinct pit.*, p.Title, p.[Desc] PackageDesc, cast(case when o.id is not null then 1 else 0 end as bit) IsBuy
    from PackageItems pit
    inner join Packages p on p.Id = pit.PackageId
    left join OrderDetails od on od.PackageItemId = pit.id
    left join orders o on o.id = od.OrderId and o.UserId = @userid and o.Status = 1
    where GradeId = @gradeid and CourseID = @courseid and examid = @Examid

    union

    select distinct pit.*, p.Title, p.[Desc] PackageDesc, cast(case when o.id is not null then 1 else 0 end as bit) IsBuy
    from PackageItems pit
    inner join Packages p on p.Id = pit.PackageId
    left join OrderDetails od on od.PackageItemId = pit.id
    left join orders o on o.id = od.OrderId and o.UserId = @userid and o.Status = 1
    where GradeId = @gradeid and CourseID = @courseid and pit.PackageId = 2

    union

    select distinct pit.*, p.Title, p.[Desc] PackageDesc, cast(case when o.id is not null then 1 else 0 end as bit) IsBuy
    from PackageItems pit
    inner join Packages p on p.Id = pit.PackageId
    left join OrderDetails od on od.PackageItemId = pit.id
    left join orders o on o.id = od.OrderId and o.UserId = @userid and o.Status = 1
    where GradeId = @gradeid and CourseID = @courseid and pit.PackageId = 3

END
GO

